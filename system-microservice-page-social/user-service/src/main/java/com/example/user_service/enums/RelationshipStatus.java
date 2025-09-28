package com.example.user_service.enums;

public enum RelationshipStatus {
    SINGLE("Độc thân"),
    IN_A_RELATIONSHIP("Đang hẹn hò"),
    ENGAGED("Đã đính hôn"),
    MARRIED("Đã kết hôn"),
    ITS_COMPLICATED("Phức tạp"),
    SEPARATED("Ly thân"),
    DIVORCED("Đã ly hôn");

    private final String description;

    RelationshipStatus(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}
