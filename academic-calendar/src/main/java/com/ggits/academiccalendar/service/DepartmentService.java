package com.ggits.academiccalendar.service;

import com.ggits.academiccalendar.dto.request.DepartmentRequest;
import com.ggits.academiccalendar.dto.response.DepartmentResponse;
import com.ggits.academiccalendar.exception.ResourceNotFoundException;
import com.ggits.academiccalendar.model.Department;
import com.ggits.academiccalendar.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository repository;

    // ─── CREATE ───────────────────────────────────────────────
    public DepartmentResponse create(DepartmentRequest request) {
        if (repository.existsByCode(request.getCode().toUpperCase())) {
            throw new IllegalArgumentException(
                "Department with code '" + request.getCode() + "' already exists");
        }

        Department department = Department.builder()
                .name(request.getName())
                .code(request.getCode().toUpperCase())
                .build();

        return toResponse(repository.save(department));
    }

    // ─── GET ALL ──────────────────────────────────────────────
    public List<DepartmentResponse> getAll() {
        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── GET BY ID ────────────────────────────────────────────
    public DepartmentResponse getById(Long id) {
        return toResponse(findOrThrow(id));
    }

    // ─── UPDATE ───────────────────────────────────────────────
    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department existing = findOrThrow(id);

        if (repository.existsByCodeAndIdNot(request.getCode().toUpperCase(), id)) {
            throw new IllegalArgumentException(
                "Department with code '" + request.getCode() + "' already exists");
        }

        existing.setName(request.getName());
        existing.setCode(request.getCode().toUpperCase());

        return toResponse(repository.save(existing));
    }

    // ─── DELETE ───────────────────────────────────────────────
    public void delete(Long id) {
        repository.delete(findOrThrow(id));
    }

    // ─── PRIVATE HELPERS ──────────────────────────────────────

    private Department findOrThrow(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Department not found with id: " + id));
    }

    private DepartmentResponse toResponse(Department d) {
        return DepartmentResponse.builder()
                .id(d.getId())
                .name(d.getName())
                .code(d.getCode())
                .createdAt(d.getCreatedAt())
                .build();
    }
}