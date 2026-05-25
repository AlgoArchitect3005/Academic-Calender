package com.ggits.academiccalendar.repository;
import com.ggits.academiccalendar.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
public interface UserRepository extends JpaRepository<User, Long> {

}
