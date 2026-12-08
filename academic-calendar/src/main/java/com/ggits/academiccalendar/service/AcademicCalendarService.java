package com.ggits.academiccalendar.service;

import com.ggits.academiccalendar.dto.request.AcademicCalendarRequest;
import com.ggits.academiccalendar.dto.response.AcademicCalendarResponse;
import com.ggits.academiccalendar.exception.ResourceNotFoundException;
import com.ggits.academiccalendar.model.AcademicCalendar;
import com.ggits.academiccalendar.repository.AcademicCalendarRepository;
import com.ggits.academiccalendar.repository.DepartmentRepository;

import jakarta.transaction.Transactional;

import com.ggits.academiccalendar.repository.CalendarEventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AcademicCalendarService {

    private final AcademicCalendarRepository repository;
    private final DepartmentRepository departmentRepository;
    private final CalendarEventRepository calendarEventRepository;

    // ─── CREATE ───────────────────────────────────────────────
    public  AcademicCalendarResponse create( AcademicCalendarRequest request) {
        validateDates(request.getStartDate(), request.getEndDate());
        // checkOverlap(request.getStartDate(), request.getEndDate(), null);

       AcademicCalendar calendar = AcademicCalendar.builder()
        .title(request.getTitle())
        .academicYear(request.getAcademicYear())
        .course(request.getCourse())
        .session(request.getSession())
        .department(
            request.getDepartmentId() != null
                ? departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found: " + request.getDepartmentId()))
                : null
        )
        .semesters(request.getSemesters())
        .startDate(request.getStartDate())
        .endDate(request.getEndDate())
        .build();

        return toResponse(Objects.requireNonNull(repository.save(calendar)));
    }

    // ─── GET ALL ──────────────────────────────────────────────
    public List<AcademicCalendarResponse> getAll() {
        return repository.findAllByOrderByStartDateDesc()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── GET BY ID ────────────────────────────────────────────
    public AcademicCalendarResponse getById( @NonNull Long id) {
        return toResponse(findOrThrow(id));
    }

    // ─── GET ACTIVE ───────────────────────────────────────────
    // Active = startDate <= today <= endDate
    public List<AcademicCalendarResponse> getActive() {
        LocalDate today = LocalDate.now();
        return repository
                .findByStartDateLessThanEqualAndEndDateGreaterThanEqual(today, today)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── UPDATE ───────────────────────────────────────────────
    public AcademicCalendarResponse update( @NonNull Long id, AcademicCalendarRequest request) {
        AcademicCalendar existing = findOrThrow(id);

        validateDates(request.getStartDate(), request.getEndDate());
        // checkOverlap(request.getStartDate(), request.getEndDate(), id);

        existing.setTitle(request.getTitle());
        existing.setAcademicYear(request.getAcademicYear());
        existing.setSemesters(request.getSemesters());
        existing.setStartDate(request.getStartDate());
        existing.setEndDate(request.getEndDate());
        existing.setCourse(request.getCourse());
        existing.setSession(request.getSession());
        existing.setDepartment(
            request.getDepartmentId() != null
                ? departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found: " + request.getDepartmentId()))
                : null
        );

        return toResponse(Objects.requireNonNull(repository.save(existing)));
    }

    // ─── DELETE ───────────────────────────────────────────────
    @Transactional
    public void delete( @NonNull Long id) {
        AcademicCalendar existing = findOrThrow(id);
            calendarEventRepository.deleteByCalendarId(id);
        repository.delete(Objects.requireNonNull(existing));
    }

    // ─── PRIVATE HELPERS ──────────────────────────────────────

    private @NonNull AcademicCalendar findOrThrow(@NonNull Long id) {
        return Objects.requireNonNull(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Academic Calendar not found with id: " + id)));
    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (!endDate.isAfter(startDate)) {
            throw new IllegalArgumentException(
                    "End date must be after start date");
        }
    }

    // private void checkOverlap(LocalDate startDate, LocalDate endDate, Long excludeId) {
    //     List<AcademicCalendar> overlapping = repository
    //             .findOverlapping(startDate, endDate, excludeId);

    //     if (!overlapping.isEmpty()) {
    //         AcademicCalendar conflict = overlapping.get(0);
    //         throw new IllegalArgumentException(
    //                 "Date range overlaps with existing calendar: '"
    //                 + conflict.getTitle() + "' ("
    //                 + conflict.getStartDate() + " → "
    //                 + conflict.getEndDate() + ")");
    //     }
    // }

   private AcademicCalendarResponse toResponse(AcademicCalendar cal) {
    return AcademicCalendarResponse.builder()
            .id(cal.getId())
            .title(cal.getTitle())
            .academicYear(cal.getAcademicYear())
            .course(cal.getCourse())
            .session(cal.getSession())
            .departmentId(cal.getDepartment() != null ? cal.getDepartment().getId() : null)
            .departmentName(cal.getDepartment() != null ? cal.getDepartment().getName() : "All Departments")
            .semesters(cal.getSemesters())
            .startDate(cal.getStartDate())
            .endDate(cal.getEndDate())
            .createdAt(cal.getCreatedAt())
            .build();
}

    
}