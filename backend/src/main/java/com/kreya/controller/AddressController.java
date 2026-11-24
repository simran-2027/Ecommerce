package com.kreya.controller;

import com.kreya.model.dto.AddressRequest;
import com.kreya.model.dto.PageDto;
import com.kreya.model.entity.Address;
import com.kreya.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
public class AddressController {
    private final AddressService addressService;

    @GetMapping
    public PageDto<Address> list(@RequestParam(defaultValue = "0") int page,
                                 @RequestParam(defaultValue = "20") int size) {
        return PageDto.from(addressService.list(page, size));
    }

    @PostMapping
    public Address create(@Valid @RequestBody AddressRequest req) {
        return addressService.create(req);
    }

    @PutMapping("/{id}")
    public Address update(@PathVariable Long id, @Valid @RequestBody AddressRequest req) {
        return addressService.update(id, req);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        addressService.delete(id);
    }
}
