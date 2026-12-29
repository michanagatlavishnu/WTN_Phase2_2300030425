package com.capstone.studentservice.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long studentId;

    @NotBlank(message = "Student name is required")
    @Size(min = 3, max = 100)
    private String studentName;

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email")
    @Column(nullable = false, unique = true)
    private String email;

    @NotBlank(message = "Department is required")
    private String department;

    @JsonIgnore
    @Column(name = "mobile_number", length = 20)
    private String mobileNumber;

    @JsonIgnore
    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @JsonIgnore
    @Column(length = 80)
    private String city;

    @JsonIgnore
    @Column(length = 300)
    private String address;

    @JsonIgnore
    @Column(name = "about_me", length = 500)
    private String aboutMe;

    @JsonIgnore
    @Lob
    @Basic(fetch = FetchType.LAZY)
    @Column(name = "profile_photo", columnDefinition = "MEDIUMBLOB")
    private byte[] profilePhoto;

    @JsonIgnore
    @Column(name = "profile_photo_content_type", length = 40)
    private String profilePhotoContentType;

    @Column(name = "profile_photo_updated_at")
    private LocalDateTime profilePhotoUpdatedAt;

    public Student() {
    }

    public boolean isHasProfilePhoto() {
        return profilePhotoUpdatedAt != null;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }

    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getAboutMe() { return aboutMe; }
    public void setAboutMe(String aboutMe) { this.aboutMe = aboutMe; }

    public byte[] getProfilePhoto() { return profilePhoto; }
    public void setProfilePhoto(byte[] profilePhoto) { this.profilePhoto = profilePhoto; }

    public String getProfilePhotoContentType() { return profilePhotoContentType; }
    public void setProfilePhotoContentType(String profilePhotoContentType) { this.profilePhotoContentType = profilePhotoContentType; }

    public LocalDateTime getProfilePhotoUpdatedAt() { return profilePhotoUpdatedAt; }
    public void setProfilePhotoUpdatedAt(LocalDateTime profilePhotoUpdatedAt) { this.profilePhotoUpdatedAt = profilePhotoUpdatedAt; }
}
