package com.kreya.repository;

import com.kreya.model.entity.Enquiry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    Page<Enquiry> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
