# 📌 System-Microservices-Page-Socials

## 📝 Giới thiệu
Trong thời đại công nghệ số phát triển mạnh mẽ, mạng xã hội đóng vai trò quan trọng trong giao tiếp, chia sẻ thông tin và giải trí, đặc biệt với thế hệ trẻ như **Gen Z** – nhóm người dùng đề cao **tính cá nhân hóa** và **tương tác tức thời**.  

Tuy nhiên, các nền tảng hiện tại (Facebook, Instagram, TikTok,...) thường bị phân mảnh về chức năng, gây bất tiện trong trải nghiệm, đồng thời còn nhiều vấn đề về **bảo mật, quyền riêng tư và khả năng mở rộng**.  

👉 Từ thực tế đó, nhóm xây dựng hệ thống **Mạng xã hội trên kiến trúc Microservices** với các mục tiêu:
- Nền tảng **tích hợp, hiện đại, linh hoạt**.
- **Khả năng mở rộng** tốt.
- Đảm bảo **bảo mật** và **tối ưu hiệu năng**.
- Hỗ trợ **tương tác tức thời** và **tính cá nhân hóa**.

---

## 🎯 Phạm vi nghiên cứu
Hệ thống mạng xã hội cơ bản với các chức năng:
- **Quản lý người dùng**: đăng ký, đăng nhập, quản lý hồ sơ cá nhân.
- **Đăng bài viết**: công khai (danh tính thật) hoặc ẩn danh.
- **Thông báo**: theo dõi hoạt động và tương tác.
- **Nhắn tin**: giao tiếp trực tiếp giữa người dùng.
- **Gợi ý xu hướng**: theo dõi bài viết nổi bật.
- **Nghe nhạc**: tích hợp Spotify API.

---

## 👥 Đối tượng sử dụng
- **Người dùng (User)**: đăng ký, đăng nhập, đăng bài, tương tác, nhắn tin, thiết lập quyền riêng tư.
- **Người kiểm duyệt (Moderator)**: xử lý báo cáo, kiểm duyệt nội dung ẩn danh, cảnh báo hoặc khóa tài khoản vi phạm.
- **Quản trị hệ thống (Admin)**: quản lý người dùng, phân quyền, giám sát hệ thống, đảm bảo bảo mật.

---

## 🛠️ Kiến trúc hệ thống
Hệ thống được thiết kế theo kiến trúc **Microservices** với **API Gateway** làm trung gian.  

### Các dịch vụ chính:
- **User-Service**: Quản lý người dùng, xác thực, hồ sơ cá nhân. (Couchbase)  
- **Post-Service**: Quản lý bài viết, bình luận, tương tác. (PostgreSQL)  
- **Notification-Service**: Xử lý và gửi thông báo. (PostgreSQL)  
- **Search-Service**: Tìm kiếm người dùng và nội dung. (Couchbase)  
- **Message-Service**: Quản lý tin nhắn người dùng. (Couchbase)  
- **Trending-Service**: Phân tích dữ liệu để hiển thị xu hướng. (PostgreSQL)  
- **Music-Service**: Quản lý phát nhạc, danh sách bài hát. (PostgreSQL + Spotify API)  
- **Presence-Service**: Quản lý trạng thái hoạt động người dùng theo thời gian thực.  
- **Crypto-Service**: Mã hóa dữ liệu (tin nhắn, bài viết, thông tin nhạy cảm).  
- **Log-Service**: Ghi log toàn bộ hoạt động người dùng và hệ thống. (PostgreSQL + Elasticsearch + Graylog)  

---

## 🧑‍💻 Tech Stack
- **Backend**: Spring Boot, Spring Security, RESTful API  
- **Database**: PostgreSQL, Couchbase  
- **Message Broker**: Kafka  
- **Cache/Session/Queue**: Redis  
- **Discovery**: Eureka  
- **Logging & Monitoring**: Graylog, Elasticsearch  
- **Frontend**: React, TypeScript, Tailwind  
- **File Storage**: Cloudinary  
- **Music Integration**: Spotify API  
- **Realtime Communication**: WebSocket  

---

## 🚀 Ưu điểm của kiến trúc Microservices
- **Tách biệt và độc lập**: từng service có thể phát triển, mở rộng, triển khai riêng biệt.  
- **Khả năng mở rộng linh hoạt**: dễ scale theo nhu cầu thực tế.  
- **Bảo mật và kiểm soát**: dịch vụ mã hóa, kiểm duyệt, log.  
- **Khả năng tương tác real-time**: hỗ trợ chat, trạng thái hoạt động tức thì.  

---
* **Trang chủ**:
<img width="1454" height="1454" alt="localhost_5173_" src="https://github.com/user-attachments/assets/2ec7e54e-80f6-4682-ace9-1ed7a9dd16cc" />
* **Bài viết**:
<img width="1454" height="1454" alt="localhost_5173_posts" src="https://github.com/user-attachments/assets/91839a54-d7d0-4292-b2a2-615875d4115c" />
* **Bạn bè**:
<img width="1454" height="1454" alt="localhost_5173_posts (1)" src="https://github.com/user-attachments/assets/c9372742-9694-4c67-9b17-cbaf070505f9" />
* **Thông báo**:
<img width="1454" height="1454" alt="localhost_5173_posts (2)" src="https://github.com/user-attachments/assets/e967c747-ed26-4706-bdf6-3f82dc97336e" />
* **Nghe nhạc**:
<img width="1454" height="1454" alt="localhost_5173_music_status=success user=nguyenvuhai60%40gmail com" src="https://github.com/user-attachments/assets/04f687e7-929b-4d06-8a51-b39236fc8a2d" />
* **Trang cá nhân**:
<img width="1454" height="1454" alt="localhost_5173_profile" src="https://github.com/user-attachments/assets/28b85f66-c239-4cf3-bfa5-ebf67a60aa01" />
* **Cài đặt**:
<img width="1454" height="1454" alt="localhost_5173_profile (1)" src="https://github.com/user-attachments/assets/54190ba7-a765-4f4f-b501-23d03de766d6" />
