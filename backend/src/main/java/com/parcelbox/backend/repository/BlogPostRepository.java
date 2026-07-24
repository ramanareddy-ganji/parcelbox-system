package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.BlogPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BlogPostRepository extends JpaRepository<BlogPost, Long> {
    Page<BlogPost> findByIsPublishedTrue(Pageable pageable);
    Page<BlogPost> findByCategoryAndIsPublishedTrue(String category, Pageable pageable);
    Optional<BlogPost> findBySlug(String slug);
}
