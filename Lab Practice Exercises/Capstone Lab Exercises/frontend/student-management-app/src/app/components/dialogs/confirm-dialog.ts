import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:10px;margin:0;padding:20px 24px 8px;font-size:18px;">
      <mat-icon [style.color]="data.danger !== false ? 'var(--error)' : 'var(--primary)'">
        {{ data.danger !== false ? 'warning_amber' : 'help_outline' }}
      </mat-icon>
      {{ data.title }}
    </h2>
    <mat-dialog-content style="color:var(--text-secondary);font-size:14px;line-height:1.55;padding:8px 24px 12px;">
      {{ data.message }}
    </mat-dialog-content>
    <div class="dialog-actions">
      <button mat-stroked-button type="button" class="sms-btn-outline" (click)="dialogRef.close(false)">
        {{ data.cancelText || 'Cancel' }}
      </button>
      <button
        mat-flat-button
        type="button"
        [class]="data.danger !== false ? 'sms-btn-danger' : 'sms-btn-primary'"
        (click)="dialogRef.close(true)"
      >
        {{ data.confirmText || 'Delete' }}
      </button>
    </div>
  `
})
export class ConfirmDialog {
  dialogRef = inject(MatDialogRef<ConfirmDialog>);
  data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
}
