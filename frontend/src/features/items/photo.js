export function readPhoto(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 1024 * 1024) return reject(Error('사진은 1MB 이하로 선택해 주세요.'));
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
      return reject(Error('JPG, PNG, WebP 사진을 선택해 주세요.'));
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error('사진을 읽지 못했어요.'));
    reader.readAsDataURL(file);
  });
}
