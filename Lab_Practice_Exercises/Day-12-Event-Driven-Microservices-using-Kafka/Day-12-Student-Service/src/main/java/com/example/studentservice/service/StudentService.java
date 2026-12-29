
package com.example.studentservice.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.studentservice.model.Student;
import com.example.studentservice.repository.StudentRepository;
import com.example.studentservice.producer.StudentProducer;
import com.example.studentservice.event.StudentEvent;

@Service
public class StudentService {

    private final StudentRepository repository;
    private final StudentProducer producer;

    public StudentService(StudentRepository repository,
                          StudentProducer producer) {

        this.repository = repository;
        this.producer = producer;
    }

    public Student addStudent(Student student) {

        student.setStudentId(null);

        Student savedStudent = repository.save(student);

        StudentEvent event = new StudentEvent(
                savedStudent.getStudentId(),
                savedStudent.getStudentName(),
                savedStudent.getEmail(),
                savedStudent.getDepartment(),
                "STUDENT_REGISTERED"
        );

        producer.sendStudentEvent(event);

        return savedStudent;
    }

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Student getStudentById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found with ID: " + id
                    ));
    }

    public Student updateStudent(Long id, Student student) {

        Student existing = getStudentById(id);

        existing.setStudentName(student.getStudentName());
        existing.setEmail(student.getEmail());
        existing.setDepartment(student.getDepartment());

        return repository.save(existing);
    }

    public void deleteStudent(Long id) {

        Student student = getStudentById(id);
        repository.delete(student);
    }
}
