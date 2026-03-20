package com.ssafy.backend.domain.shortform.event;

public record ShortformUploadedEvent(String shortformId, String videoKey) {
}
