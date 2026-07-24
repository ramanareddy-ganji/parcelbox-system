package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.ContactMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
    Page<ContactMessage> findAll(Pageable pageable);
    long countByStatus(ContactMessage.MessageStatus status);
}
