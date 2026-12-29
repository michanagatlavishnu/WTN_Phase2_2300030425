import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth';
import { ThemeService } from '../../services/theme';
import { MarksService } from '../../services/marks';
import { StudentService } from '../../services/student';
import { Role } from '../../models/auth';
import { NotificationItem } from '../../models/marks';
import { Footer } from '../footer/footer';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  roles: Role[];
  section: string;
}

const LAST_SEEN_KEY = 'campuscore-last-notif-id';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatMenuModule,
    MatBadgeModule,
    MatProgressSpinnerModule,
    Footer
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit {
  auth = inject(AuthService);
  themeService = inject(ThemeService);
  studentService = inject(StudentService);
  private marksService = inject(MarksService);
  private router = inject(Router);

  sidebarCollapsed = signal(false);
  mobileMenuOpen = signal(false);
  currentUrl = signal(this.router.url);

  // Real notifications state (GET /api/marks/notifications, polled periodically)
  notifications = signal<NotificationItem[]>([]);
  notifLoading = signal(false);
  notifUnavailable = signal(false);
  private lastSeenId = signal<number>(this.readLastSeenId());

  readonly canViewNotifications = computed(() =>
    this.auth.hasRole(['ADMIN', 'FACULTY'])
  );

  readonly unreadCount = computed(() =>
    this.notifications().filter(n => n.notificationId > this.lastSeenId()).length
  );

  private readonly navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'space_dashboard', roles: ['ADMIN', 'FACULTY', 'STUDENT'], section: 'Overview' },
    { label: 'Admission Requests', route: '/admission-requests', icon: 'how_to_reg', roles: ['ADMIN'], section: 'Administration' },
    { label: 'Register Student', route: '/student-registration', icon: 'person_add', roles: ['ADMIN'], section: 'Administration' },
    { label: 'Students', route: '/students', icon: 'groups', roles: ['ADMIN', 'FACULTY'], section: 'Administration' },
    { label: 'Faculty', route: '/faculty-management', icon: 'co_present', roles: ['ADMIN'], section: 'Administration' },
    { label: 'Courses', route: '/courses', icon: 'menu_book', roles: ['ADMIN', 'FACULTY', 'STUDENT'], section: 'Academics' },
    { label: 'Marks', route: '/marks', icon: 'grading', roles: ['ADMIN', 'FACULTY'], section: 'Academics' },
    { label: 'My Profile', route: '/faculty-profile', icon: 'badge', roles: ['FACULTY'], section: 'Personal' },
    { label: 'My Profile', route: '/student-profile', icon: 'badge', roles: ['STUDENT'], section: 'Personal' }
  ];

  private readonly routeMeta: Record<string, { section: string; title: string }> = {
    '/dashboard': { section: 'Overview', title: 'Dashboard' },
    '/admission-requests': { section: 'Administration', title: 'Admission Requests' },
    '/student-registration': { section: 'Administration', title: 'Student Registration' },
    '/students': { section: 'Administration', title: 'Student Management' },
    '/faculty-management': { section: 'Administration', title: 'Faculty Management' },
    '/faculty-profile': { section: 'Personal', title: 'My Profile' },
    '/courses': { section: 'Academics', title: 'Course Management' },
    '/marks': { section: 'Academics', title: 'Marks Management' },
    '/student-profile': { section: 'Personal', title: 'Student Profile' }
  };

  groupedNav = computed(() => {
    const visible = this.navItems.filter(item => this.auth.hasRole(item.roles));
    const map = new Map<string, NavItem[]>();
    for (const item of visible) {
      const list = map.get(item.section) ?? [];
      list.push(item);
      map.set(item.section, list);
    }
    return Array.from(map.entries()).map(([section, items]) => ({ section, items }));
  });

  breadcrumb = computed(() => {
    const cleanUrl = this.currentUrl().split('?')[0].split('#')[0];
    return this.routeMeta[cleanUrl] ?? { section: 'Overview', title: 'Dashboard' };
  });

  userInitials = computed(() => {
    const name = (
      this.studentService.myDisplayName() ||
      this.auth.myFacultyName() ||
      this.auth.getUsername()
    ).trim();
    if (!name) return 'U';
    const parts = name.split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  });

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe(event => {
        this.currentUrl.set(event.urlAfterRedirects);
        this.mobileMenuOpen.set(false);
      });

    // Periodic polling every 30s for authorized Admin & Faculty users
    interval(30000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (this.auth.isAuthenticated() && this.canViewNotifications()) {
          this.loadNotifications(true);
        }
      });
  }

  ngOnInit(): void {
    if (this.canViewNotifications()) {
      this.loadNotifications();
    }
    if (this.auth.hasRole(['FACULTY'])) {
      this.auth.getMyFacultyProfile().subscribe({ error: () => {} });
    }
    if (this.auth.hasRole(['STUDENT']) && this.auth.getStudentId() != null) {
      this.studentService.getMyProfile().subscribe({
        next: profile => {
          if (profile.hasProfilePhoto) {
            this.studentService.refreshMyPhoto();
          }
        },
        error: () => {}
      });
    }
  }

  loadNotifications(silent = false): void {
    if (!this.canViewNotifications()) return;
    if (!silent) this.notifLoading.set(true);

    this.marksService.getNotifications().subscribe({
      next: data => {
        this.notifications.set(Array.isArray(data) ? data : []);
        this.notifUnavailable.set(false);
        this.notifLoading.set(false);
      },
      error: () => {
        this.notifUnavailable.set(true);
        this.notifLoading.set(false);
      }
    });
  }

  markNotificationsRead(): void {
    const maxId = this.notifications().reduce(
      (max, n) => Math.max(max, n.notificationId ?? 0),
      this.lastSeenId()
    );
    this.lastSeenId.set(maxId);
    try {
      localStorage.setItem(LAST_SEEN_KEY, String(maxId));
    } catch {
      // Ignore storage errors
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(v => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  logout(): void {
    this.mobileMenuOpen.set(false);
    this.auth.logout();
  }

  private readLastSeenId(): number {
    try {
      const val = Number(localStorage.getItem(LAST_SEEN_KEY));
      return Number.isFinite(val) ? val : 0;
    } catch {
      return 0;
    }
  }
}
