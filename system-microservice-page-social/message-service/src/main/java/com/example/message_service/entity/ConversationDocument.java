package com.example.message_service.entity;

import com.couchbase.client.java.json.JsonObject;
import com.example.message_service.dto.response.ParticipantResponse;
import com.example.message_service.enums.PresenceEventType;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.couchbase.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Data
@Document
public class ConversationDocument {
    @Id
    private String idConversation;
    private List<ParticipantResponse> participants;
    private MessageDocument lastMessage;
    private Long updatedAt;
    private boolean isGroup;
    private String groupName;
    private String groupAvatar;

    public JsonObject toJsonObject() {
        JsonObject json = JsonObject.create()
                .put("idConversation", idConversation)
                .put("updatedAt", updatedAt)
                .put("isGroup", isGroup);

        if (participants != null) {
            json.put("participants", participants.stream()
                    .map(p -> JsonObject.create()
                            .put("userId", p.getUserId())
                            .put("fullName", p.getFullName())
                            .put("avatarUrl", p.getAvatarUrl())
                            .put("status", p.getStatus() != null ? p.getStatus().name() : null))
                    .collect(Collectors.toList()));
        }

        if (lastMessage != null) {
            json.put("lastMessage", lastMessage.toJsonObject());
        }
        if (groupName != null) {
            json.put("groupName", groupName);
        }
        if (groupAvatar != null) {
            json.put("groupAvatar", groupAvatar);
        }
        return json;
    }


    public static ConversationDocument fromJsonObject(JsonObject json) {
        ConversationDocument conversation = new ConversationDocument();
        conversation.setIdConversation(json.getString("idConversation"));

        // Convert participants
        List<ParticipantResponse> participants = new ArrayList<>();
        if (json.containsKey("participants")) {
            for (Object obj : json.getArray("participants")) {
                JsonObject pJson = (JsonObject) obj; // ép kiểu trực tiếp
                ParticipantResponse p = new ParticipantResponse();
                p.setUserId(pJson.getString("userId"));
                p.setFullName(pJson.getString("fullName"));
                p.setAvatarUrl(pJson.getString("avatarUrl"));

                if (pJson.containsKey("status") && pJson.getString("status") != null) {
                    try {
                        p.setStatus(PresenceEventType.valueOf(pJson.getString("status")));
                    } catch (IllegalArgumentException ex) {
                        p.setStatus(PresenceEventType.UNKNOWN);
                    }
                }
                participants.add(p);
            }
        }
        conversation.setParticipants(participants);

        conversation.setUpdatedAt(json.getLong("updatedAt"));
        conversation.setGroup(json.getBoolean("isGroup"));

        if (json.containsKey("lastMessage")) {
            conversation.setLastMessage(MessageDocument.fromJsonObject(json.getObject("lastMessage")));
        }
        if (json.containsKey("groupName")) {
            conversation.setGroupName(json.getString("groupName"));
        }
        if (json.containsKey("groupAvatar")) {
            conversation.setGroupAvatar(json.getString("groupAvatar"));
        }
        return conversation;
    }


}