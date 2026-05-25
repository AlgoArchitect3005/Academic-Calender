package com.ggits.academiccalendar.repository;
import com.ggits.academiccalendar.model.Department;
import org.springframework.data.jpa.repository.JpaRepository;
public interface DepartmentRepository extends JpaRepository<Department, Long> {

}
