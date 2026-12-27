package com.capstone.studentservice.service;

import java.util.List;


import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataIntegrityViolationException;

import com.capstone.studentservice.model.Student;
import com.capstone.studentservice.repository.StudentRepository;
import org.springframework.context.ApplicationEventPublisher;

import com.capstone.studentservice.event.StudentRegisteredEvent;
@Service
public class StudentService {

    private final StudentRepository repository;
    private final ApplicationEventPublisher eventPublisher;

    public StudentService(
            StudentRepository repository,
            ApplicationEventPublisher eventPublisher) {

        this.repository = repository;
        this.eventPublisher = eventPublisher;
    }

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Student getStudentById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found"
                    )
                );
    }
    @Transactional
    public Student registerStudent(Student student) {

        student.setStudentId(null);

        if (repository.existsByEmail(student.getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Student email already exists"
            );
        }

        try {

            Student savedStudent =
                    repository.saveAndFlush(student);

            StudentRegisteredEvent event =
                    new StudentRegisteredEvent(
                        savedStudent.getStudentId(),
                        savedStudent.getStudentName(),
                        savedStudent.getDepartment(),
                        "STUDENT_REGISTERED"
                    );

            eventPublisher.publishEvent(event);

            return savedStudent;

        } catch (DataIntegrityViolationException exception) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Student email already exists"
            );
        }
    }

    @Transactional
    public Student updateStudent(
            Long id, Student student) {

        Student existing = getStudentById(id);

        if (repository.existsByEmailAndStudentIdNot(
                student.getEmail(), id)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Email already registered"
            );
        }

        existing.setStudentName(student.getStudentName());
        existing.setEmail(student.getEmail());
        existing.setDepartment(student.getDepartment());

        return saveStudent(existing);
    }

    @Transactional
    public void deleteStudent(Long id) {

        Student student = getStudentById(id);

        repository.delete(student);
    }

    private Student saveStudent(Student student) {

        try {
            return repository.saveAndFlush(student);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Student data conflicts with existing records",
                ex
            );
        }
    }
}