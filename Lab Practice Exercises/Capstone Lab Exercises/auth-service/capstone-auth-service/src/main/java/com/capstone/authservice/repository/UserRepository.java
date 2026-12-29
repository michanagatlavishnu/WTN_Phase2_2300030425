package com.capstone.authservice.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.capstone.authservice.model.AccountStatus;
import com.capstone.authservice.model.Role;
import com.capstone.authservice.model.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    Optional<User> findByUsernameIgnoreCase(String username);

    boolean existsByUsername(String username);

    boolean existsByUsernameIgnoreCase(String username);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndUserIdNot(String email, Long userId);

    boolean existsByStudentId(Long studentId);

    List<User> findByRoleOrderByCreatedAtDesc(Role role);

    List<User> findByRoleAndAccountStatusIsNotNullOrderByCreatedAtDesc(Role role);

    List<User> findByRoleAndAccountStatusOrderByCreatedAtDesc(Role role, AccountStatus status);

    long countByRoleAndAccountStatus(Role role, AccountStatus status);

    @Query("select u.studentId from User u where u.studentId is not null and (u.accountStatus is null or u.accountStatus = com.capstone.authservice.model.AccountStatus.APPROVED)")
    List<Long> findActiveLinkedStudentIds();
}
