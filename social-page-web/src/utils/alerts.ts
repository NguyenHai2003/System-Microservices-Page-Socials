// src/utils/alerts.ts
import Swal from 'sweetalert2'

// Toast mặc định
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: true,
  background: '#fff',
  color: '#333'
})

// Modal xác nhận có style vui vẻ
const confirmAlert = ({
  message,
  confirmText = 'Oke luôn',
  cancelText = 'Thôi để sau'
}: {
  message: string
  confirmText?: string
  cancelText?: string
}) => {
  return Swal.fire({
    title: 'Bạn chắc chưa?',
    text: message,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    confirmButtonColor: '#f87171', // đỏ hồng
    cancelButtonColor: '#9ca3af', // xám
    background: '#fffaf0',
    color: '#333'
  })
}

// Thành công
const showAlertSuccess = (message: string) => {
  Swal.fire({
    title: 'Thành công!',
    text: message,
    icon: 'success',
    confirmButtonText: 'Tuyệt vời!',
    background: '#f0fff4',
    confirmButtonColor: '#34d399'
  })
}

// Thất bại
const showAlertError = (message: string) => {
  Swal.fire({
    title: 'Oops!',
    text: message,
    icon: 'error',
    confirmButtonText: 'Biết rồi...',
    background: '#fff1f2',
    confirmButtonColor: '#f87171'
  })
}

const showToastSuccess = (message: string) => {
  Toast.fire({
    icon: 'success',
    title: `${message}`
  })
}

const showToastWarning = (message: string) => {
  Toast.fire({
    icon: 'warning',
    title: `${message}`
  })
}

const showToastError = (message: string) => {
  Toast.fire({
    icon: 'error',
    title: `${message}`
  })
}

// Toast thông báo
const showNotificationToast = (title: string, message: string) => {
  Swal.fire({
    title: title,
    text: message,
    toast: true,
    position: 'bottom-right',
    showConfirmButton: false,
    timer: 4000,
    timerProgressBar: true,
    background: '#fef3c7',
    color: '#1f2937',
    icon: 'info',
    customClass: {
      popup: 'animate__animated animate__bounceInLeft'
    }
  })
}

export {
  showToastSuccess,
  showToastError,
  showToastWarning,
  showAlertError,
  showAlertSuccess,
  confirmAlert,
  showNotificationToast
}
