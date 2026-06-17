import axios from 'axios'

export default class EditorImages {
  constructor(
    element,
    virtualElement,
    isLoading,
    isLoaded,
    showNotifications,
    fileInput
  ) {
    this.element = element
    this.virtualElement = virtualElement

    this.imgUploader = fileInput

    this.isLoading = isLoading
    this.isLoaded = isLoaded
    this.showNotifications = showNotifications

    this.onClick = this.onClick.bind(this)
    this.onFileChange = this.onFileChange.bind(this)

    this.element.addEventListener('click', this.onClick)

    if (this.imgUploader) {
      this.imgUploader.addEventListener('change', this.onFileChange)
    }
  }

  onClick() {
    if (this.imgUploader) {
      this.imgUploader.click()
    }
  }

  async onFileChange() {
    if (!this.imgUploader.files || !this.imgUploader.files[0]) return

    const formData = new FormData()
    formData.append('image', this.imgUploader.files[0])

    this.isLoading()

    try {
      const res = await axios.post('./api/uploadImage.php', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      const newSrc = `./img/${res.data.src}`

      this.virtualElement.src = newSrc
      this.element.src = newSrc
    } catch (e) {
      this.showNotifications('Ошибка сохранения', 'danger')
    } finally {
      this.imgUploader.value = ''
      this.isLoaded()
    }
  }

  destroy() {
    this.element.removeEventListener('click', this.onClick)

    if (this.imgUploader) {
      this.imgUploader.removeEventListener('change', this.onFileChange)
    }
  }
}
