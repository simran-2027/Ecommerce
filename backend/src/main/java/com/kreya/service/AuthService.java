package com.kreya.service;

import com.kreya.config.JwtService;
import com.kreya.exception.BadRequestException;
import com.kreya.exception.ResourceNotFoundException;
import com.kreya.model.dto.*;
import com.kreya.model.entity.Cart;
import com.kreya.model.entity.User;
import com.kreya.repository.CartRepository;
import com.kreya.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw new BadRequestException("Email already registered");
        }
        User user = User.builder()
                .name(req.name())
                .email(req.email().toLowerCase())
                .password(passwordEncoder.encode(req.password()))
                .phone(req.phone())
                .role(User.Role.CUSTOMER)
                .build();
        user = userRepository.save(user);
        Cart cart = Cart.builder().user(user).build();
        cartRepository.save(cart);
        user.setCart(cart);
        return new AuthResponse(tokenFor(user), UserDto.of(user));
    }

    public AuthResponse login(AuthRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email(), req.password()));
        User user = userRepository.findByEmail(req.email())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return new AuthResponse(tokenFor(user), UserDto.of(user));
    }

    private String tokenFor(User user) {
        return jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
    }
}
