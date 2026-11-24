package com.kreya.service;

import com.kreya.exception.ResourceNotFoundException;
import com.kreya.model.dto.AddressRequest;
import com.kreya.model.entity.Address;
import com.kreya.model.entity.User;
import com.kreya.repository.AddressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
@RequiredArgsConstructor
public class AddressService {
    private final AddressRepository addressRepository;
    private final UserService userService;

    private Authentication auth() {
        return SecurityContextHolder.getContext().getAuthentication();
    }

    @Transactional(readOnly = true)
    public Page<Address> list(int page, int size) {
        return addressRepository.findByUserId(userService.currentUser(auth()).getId(),
                PageRequest.of(page, size));
    }

    @Transactional
    public Address create(AddressRequest req) {
        User user = userService.currentUser(auth());
        Address a = toEntity(new Address(), req);
        a.setUser(user);
        if (req.defaultAddress()) clearDefaults(user.getId());
        return addressRepository.save(a);
    }

    @Transactional
    public Address update(Long id, AddressRequest req) {
        Address a = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));
        Long uid = a.getUser().getId();
        toEntity(a, req);
        if (req.defaultAddress()) clearDefaults(uid);
        return addressRepository.save(a);
    }

    @Transactional
    public void delete(Long id) {
        Address a = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));
        addressRepository.delete(a);
    }

    private void clearDefaults(Long userId) {
        addressRepository.findByUserId(userId)
                .forEach(a -> { a.setDefaultAddress(false); addressRepository.save(a); });
    }

    private Address toEntity(Address a, AddressRequest r) {
        a.setFullName(r.fullName());
        a.setPhone(r.phone());
        a.setLine1(r.line1());
        a.setLine2(r.line2());
        a.setCity(r.city());
        a.setState(r.state());
        a.setPincode(r.pincode());
        a.setDefaultAddress(r.defaultAddress());
        return a;
    }
}
