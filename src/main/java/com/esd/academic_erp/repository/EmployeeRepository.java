
package com.esd.academic_erp.repository;

import com.esd.academic_erp.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository
        extends JpaRepository<Employee, Integer> {

    Optional<Employee> findByEmail(String email);

    // All employees sorted by name, for the admin's faculty dropdown
    List<Employee> findAllByOrderByFirstNameAscLastNameAsc();
}
