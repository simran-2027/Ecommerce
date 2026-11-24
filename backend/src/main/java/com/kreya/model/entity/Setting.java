package com.kreya.model.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "settings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Setting {
    @Id
    @Column(name = "setting_key", length = 100)
    private String key;

    @Column(length = 500)
    private String value;
}
