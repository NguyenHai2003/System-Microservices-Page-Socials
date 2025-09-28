package com.example.message_service.controller;

import com.example.message_service.dto.response.ApiResponse;
import com.example.message_service.dto.response.ParticipantResponse;
import com.example.message_service.entity.ConversationDocument;
import com.example.message_service.service.interfaces.IConversationService;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.List;

@Controller
public class ConversationWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;
    private final IConversationService conversationService;

    public ConversationWebSocketController(SimpMessagingTemplate messagingTemplate,
                                           IConversationService conversationService) {
        this.messagingTemplate = messagingTemplate;
        this.conversationService = conversationService;
    }

    // ============= Fetch all =============
    // Client publish:  /app/conversations.fetchAll
    // Server respond:  /user/queue/conversations
    @MessageMapping("/conversations.fetchAll")
    public void fetchAllConversations(SimpMessageHeaderAccessor accessor, Principal principal) {
        String userId = principal.getName();
        String token  = requireToken(accessor);

        List<ConversationDocument> items =
                conversationService.getAllConversationsOfUser(userId, token);

        ApiResponse<List<ConversationDocument>> resp = ApiResponse.<List<ConversationDocument>>builder()
                .code(200)
                .message("Get all conversations of user successfully")
                .result(items)
                .build();

        messagingTemplate.convertAndSendToUser(userId, "/queue/conversations", resp);
    }

    // ============= Create =============
    // Client publish:  /app/conversations.create
    // Payload:         ConversationDocument (client có thể truyền participants, title...)
    // Server respond:  /user/queue/conversations (trả cho creator) + fan-out cho participants
    @MessageMapping("/conversations.create")
    public void createConversation(@Payload ConversationDocument payload,
                                   SimpMessageHeaderAccessor accessor,
                                   Principal principal) {
        String userId = principal.getName();
        String token  = requireToken(accessor);

        // Bắt buộc override owner/creator từ Principal để tránh spoofing
        ConversationDocument created = conversationService.createConversation(payload, userId, token);

        ApiResponse<ConversationDocument> resp = ApiResponse.<ConversationDocument>builder()
                .code(200)
                .message("Conversation created successfully")
                .result(created)
                .build();

        // Gửi cho creator
        messagingTemplate.convertAndSendToUser(userId, "/queue/conversations", resp);

        // Fan-out tới các participant khác (nếu muốn realtime hiển thị conversation mới)
        if (created.getParticipants() != null) {
            for (ParticipantResponse participant : created.getParticipants()) {
                String participantId = participant.getUserId();
                if (!participantId.equals(userId)) {
                    messagingTemplate.convertAndSendToUser(participantId, "/queue/conversations", resp);
                }
            }
        }

    }

    @MessageExceptionHandler
    public void handleException(Throwable ex, Principal principal) {
        if (principal == null) return;
        ApiResponse<Void> err = ApiResponse.<Void>builder()
                .code(400)
                .message(ex.getMessage())
                .result(null)
                .build();
        messagingTemplate.convertAndSendToUser(principal.getName(), "/queue/conversations", err);
    }

    private String requireToken(SimpMessageHeaderAccessor accessor) {
        Object token = accessor.getSessionAttributes() != null
                ? accessor.getSessionAttributes().get("accessToken")
                : null;
        if (token == null) throw new IllegalStateException("Missing access token in session");
        return token.toString();
    }
}
