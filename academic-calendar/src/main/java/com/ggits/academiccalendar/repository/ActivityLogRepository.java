package com.ggits.academiccalendar.repository;
import com.ggits.academiccalendar.model.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {

}
