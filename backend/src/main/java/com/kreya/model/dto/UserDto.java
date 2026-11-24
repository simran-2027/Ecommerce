package com.kreya.model.dto;

public record UserDto(Long id, String name, String email, String phone, String role) {
    public static UserDto of(com.kreya.model.entity.User u) {
        return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getPhone(), u.getRole().name());
    }
}
