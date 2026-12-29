import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface RejectDialogData {
  fullName: string;
  username: string;
}

@Component({
  selector: 'app-reject-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:8px;margin:0;padding:20px 24px 6px;font-size:18px;">
      <mat-icon style="color:var(--error)">cancel</mat-icon>
      Reject Registration
    </h2>
    <mat-dialog-content style="padding-top:6px;">
      <p style="margin:0 0 14px;color:var(--text-secondary);font-size:13.5px;line-height:1.5;">
        Rejecting request from <strong>{{ data.fullName }}</strong> ({{ data.username }}). You may include an optional reason shown to the applicant when they try to sign in.
      </p>
      <mat-form-field appearance="outline" style="width:100%;">
        <mat-label>Reason (optional)</mat-label>
        <textarea matInput rows="3" maxlength="500" [(ngModel)]="reason" placeholder="e.g., Duplicate email or incomplete enrollment details"></textarea>
        <mat-hint align="end">{{ reason.length }}/500</mat-hint>
      </mat-form-field>
    </mat-dialog-content>
    <div class="dialog-actions">
      <button mat-stroked-button type="button" class="sms-btn-outline" (click)="dialogRef.close(null)">Cancel</button>
      <button mat-flat-button type="button" class="sms-btn-danger" (click)="dialogRef.close(reason.trim())">
        Reject Request
      </button>
    </div>
  `
})
export class RejectDialog {
  dialogRef = inject(MatDialogRef<RejectDialog>);
  data = inject<RejectDialogData>(MAT_DIALOG_DATA);
  reason = '';
}
