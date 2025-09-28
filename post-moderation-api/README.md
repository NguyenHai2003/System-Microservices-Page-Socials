## Yêu cầu

- Python 3.10+
- PostgreSQL 13+
- `ffmpeg` (để Whisper hoạt động) (tải như bên cái repo moderation)
- (Tùy chọn) GPU CUDA

## Thêm file .env vào dự án

<img width="573" height="519" alt="image" src="https://github.com/user-attachments/assets/9a4a4f1f-e9ce-4861-bf04-ff60f874369a" />


## Mở PowerShell
cd tới thư mục dự án, lần lượt chạy các lệnh
### Tạo môi trường
`python -m venv .venv`  

### Active môi trường
`.\.venv\Scripts\Activate.ps1`

### Tải thư viện
`pip install -r requirements.txt`

### Chạy app
`python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`

### Thấy dòng Application startup complete là ok

<img width="1004" height="477" alt="image" src="https://github.com/user-attachments/assets/221d9864-5f47-4c5f-bf16-4508fb3cfe03" />

