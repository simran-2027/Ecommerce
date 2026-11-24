package com.kreya.service;

import com.kreya.model.dto.EnquiryRequest;
import com.kreya.model.entity.Enquiry;
import com.kreya.repository.EnquiryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EnquiryService {
    private final EnquiryRepository enquiryRepository;

    @Transactional
    public Enquiry submit(EnquiryRequest req) {
        return enquiryRepository.save(Enquiry.builder()
                .name(req.name())
                .email(req.email())
                .phone(req.phone())
                .subject(req.subject())
                .message(req.message())
                .build());
    }

    @Transactional(readOnly = true)
    public Page<Enquiry> adminList(int page, int size) {
        return enquiryRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size));
    }

    @Transactional
    public Enquiry setResolved(Long id, boolean resolved) {
        Enquiry e = enquiryRepository.findById(id)
                .orElseThrow(() -> new com.kreya.exception.ResourceNotFoundException("Enquiry not found"));
        e.setResolved(resolved);
        return enquiryRepository.save(e);
    }
}
