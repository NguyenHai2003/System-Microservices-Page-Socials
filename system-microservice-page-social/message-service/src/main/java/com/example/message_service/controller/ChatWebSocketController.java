package com.example.message_service.controller;

import com.example.message_service.dto.request.ChatFetchMessagesRequest;
import com.example.message_service.dto.response.ChatFetchMessagesResponse;
import com.example.message_service.dto.websocket.ChatDeleteMessageRequest;
import com.example.message_service.dto.websocket.ChatMarkReadRequest;
import com.example.message_service.dto.websocket.ChatSendMessageRequest;
import com.example.message_service.entity.MessageDocument;
import com.example.message_service.service.impl.MessageServiceImpl;
import com.example.message_service.utils.WebSocketSessionRegistry;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessageType;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.user.SimpSession;
import org.springframework.messaging.simp.user.SimpUser;
import org.springframework.messaging.simp.user.SimpUserRegistry;
import org.springframework.stereotype.Controller;
import org.springframework.util.MimeTypeUtils;

import java.security.Principal;
import java.util.List;

@Controller
public class ChatWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;
    private final MessageServiceImpl messageService;
    private final SimpUserRegistry userRegistry;

    public ChatWebSocketController(SimpMessagingTemplate messagingTemplate,
                                   MessageServiceImpl messageService,
                                   SimpUserRegistry userRegistry) {
        this.messagingTemplate = messagingTemplate;
        this.messageService = messageService;
        this.userRegistry = userRegistry;
    }

    @MessageMapping("/chat.fetchAllMessages")
    public void fetchAllMessages(@Payload ChatFetchMessagesRequest request,
                                 SimpMessageHeaderAccessor accessor,
                                 Principal principal) {
        String userId = principal.getName();
        String token  = requireToken(accessor);
        System.out.println("request: " + request);
        System.out.println("userId" +userId);
        var messages = messageService.getAllMessagesOfAConversation(request.getConversationId(), token, userId);

        ChatFetchMessagesResponse resp = new ChatFetchMessagesResponse();
        resp.setType("fetchAllMessagesResult");
        resp.setConversationId(request.getConversationId());
        resp.setMessages(messages);

        // 🔒 Chốt đúng session gọi request
        SimpMessageHeaderAccessor out = SimpMessageHeaderAccessor.create(SimpMessageType.MESSAGE);
        out.setSessionId(accessor.getSessionId());
        out.setContentType(MimeTypeUtils.APPLICATION_JSON);
        out.setLeaveMutable(true);

        System.out.println("[WS] to user=" + userId + " session=" + accessor.getSessionId() + " /queue/messages");
        messagingTemplate.convertAndSendToUser(principal.getName(), "/queue/messages", resp, out.getMessageHeaders());


    }

    @MessageMapping("/chat.send")
    public void sendMessage(@Payload ChatSendMessageRequest request,
                            SimpMessageHeaderAccessor accessor,
                            Principal principal) {
        String userId = principal.getName();
        String token  = requireToken(accessor);

        MessageDocument msg = new MessageDocument();
        msg.setConversationId(request.getConversationId());
        msg.setSenderId(userId); // override chống spoofing
        msg.setText(request.getText());

        MessageDocument saved = messageService.sendMessage(msg, token, userId);

        // Fan-out theo participant
        saved.getEncryptedKeys().forEach((participant, key) -> {
            messagingTemplate.convertAndSendToUser(participant, "/queue/messages", saved);
        });
    }

    @MessageMapping("/chat.markRead")
    public void markAsRead(@Payload ChatMarkReadRequest request,
                           SimpMessageHeaderAccessor accessor,
                           Principal principal) {
        String userId = principal.getName();
        messageService.markMessageAsRead(request.getMessageId(), userId);
    }

    @MessageMapping("/chat.delete")
    public void deleteMessage(@Payload ChatDeleteMessageRequest request,
                              SimpMessageHeaderAccessor accessor,
                              Principal principal) {
        String userId = principal.getName();
        messageService.deleteMessageForUser(request.getMessageId(), userId);
    }

    private String requireToken(SimpMessageHeaderAccessor accessor) {
        Object token = accessor.getSessionAttributes() != null
                ? accessor.getSessionAttributes().get("accessToken")
                : null;
        if (token == null) throw new IllegalStateException("Missing access token in session");
        return token.toString();
    }
}
