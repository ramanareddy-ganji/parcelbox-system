package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.Branch;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BranchRepository extends JpaRepository<Branch, Long> {
    List<Branch> findByIsActiveTrueOrderByNameAsc();
}
