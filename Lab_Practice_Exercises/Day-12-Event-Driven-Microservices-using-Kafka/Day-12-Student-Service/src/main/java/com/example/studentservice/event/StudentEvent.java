
package com.example.studentservice.event;

public class StudentEvent {

    private Long studentId;
    private String studentName;
    private String email;
    private String department;
    private String eventType;

    public StudentEvent() {
    }

    public StudentEvent(Long studentId, String studentName,
                        String email, String department,
                        String eventType) {

        this.studentId = studentId;
        this.studentName = studentName;
        this.email = email;
        this.department = department;
        this.eventType = eventType;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }
}
