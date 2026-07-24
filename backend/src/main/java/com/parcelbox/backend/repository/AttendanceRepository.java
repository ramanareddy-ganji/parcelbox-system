package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.Attendance;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    Optional<Attendance> findByEmployeeIdAndDate(Long employeeId, LocalDate date);
    Page<Attendance> findByEmployeeIdOrderByDateDesc(Long employeeId, Pageable pageable);
}
