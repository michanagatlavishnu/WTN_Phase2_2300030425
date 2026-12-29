package com.capstone.authservice.dto;

public record AdmissionSummaryDTO(
    long pendingCount,
    long approvedCount,
    long rejectedCount,
    long totalCount
) {
}
