package com.kreya.service;

import com.kreya.exception.ResourceNotFoundException;
import com.kreya.model.entity.User;
import com.kreya.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public User currentUser(Authentication auth) {
        String email = ((UserDetails) auth.getPrincipal()).getUsername();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional(readOnly = true)
    public User currentUserOrNull(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) return null;
        try {
            return currentUser(auth);
        } catch (Exception e) {
            return null;
        }
    }
}
