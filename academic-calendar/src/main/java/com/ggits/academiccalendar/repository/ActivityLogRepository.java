package com.ggits.academiccalendar.repository;
import com.ggits.academiccalendar.model.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {

    public List<ActivityLog> findTop5ByOrderByTimestampDesc();
}
