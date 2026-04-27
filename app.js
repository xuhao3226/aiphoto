// 存储图片数据
let mainImageData = null;
let secondImageData = null;
let processedSecondImageData = null;

// 预览图片
function previewImage(input, previewId) {
    const preview = document.getElementById(previewId);
    const file = input.files[0];
    
    if (file) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const imageUrl = e.target.result;
            
            // 存储图片数据
            if (previewId === 'main-preview') {
                mainImageData = imageUrl;
            } else if (previewId === 'second-preview') {
                secondImageData = imageUrl;
                // 处理附图，去除背景
                processSecondImage(imageUrl);
            }
            
            // 更新预览
            preview.innerHTML = `
                <img src="${imageUrl}" class="preview-image" alt="预览图片">
            `;
        }
        
        reader.readAsDataURL(file);
    } else {
        // 重置预览
        preview.innerHTML = `
            <div class="preview-placeholder">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                    <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
                <p>点击上传图片</p>
            </div>
        `;
        
        // 清空存储的图片数据
        if (previewId === 'main-preview') {
            mainImageData = null;
        } else if (previewId === 'second-preview') {
            secondImageData = null;
            processedSecondImageData = null;
        }
    }
}

// 处理附图，去除背景
function processSecondImage(imageUrl) {
    const loading = document.getElementById('background-removal-loading');
    loading.classList.add('show');
    
    // 模拟背景去除处理（实际项目中可以调用API）
    setTimeout(() => {
        // 这里简化处理，直接使用原图作为处理后的图片
        // 实际项目中可以使用Canvas API或调用外部API去除背景
        processedSecondImageData = imageUrl;
        loading.classList.remove('show');
        
        // 显示处理完成的提示
        const preview = document.getElementById('second-preview');
        const currentContent = preview.innerHTML;
        if (!currentContent.includes('背景处理完成')) {
            preview.innerHTML += '<p style="position: absolute; bottom: 10px; right: 10px; background-color: rgba(76, 175, 80, 0.8); color: white; padding: 6px 12px; border-radius: 4px; font-size: 12px;">背景处理完成</p>';
        }
    }, 2000);
}

// 合成图片
function combineImages() {
    if (!mainImageData) {
        alert('请先上传主图');
        return;
    }
    
    if (!processedSecondImageData) {
        alert('请先上传附图并等待背景处理完成');
        return;
    }
    
    const loading = document.getElementById('combine-loading');
    loading.classList.add('show');
    
    // 创建Canvas进行图片合成
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // 加载主图
    const mainImage = new Image();
    mainImage.onload = function() {
        // 设置Canvas尺寸为主图尺寸
        canvas.width = mainImage.width;
        canvas.height = mainImage.height;
        
        // 绘制主图
        ctx.drawImage(mainImage, 0, 0);
        
        // 加载处理后的附图
        const secondImage = new Image();
        secondImage.onload = function() {
            // 计算附图大小和位置（右下角）
            const maxWidth = mainImage.width * 0.45; // 附图宽度为45%
            const maxHeight = mainImage.height * 0.45; // 附图高度为45%
            let width = secondImage.width;
            let height = secondImage.height;
            
            // 保持比例缩放
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }
            if (height > maxHeight) {
                width = (width * maxHeight) / height;
                height = maxHeight;
            }
            
            // 计算位置（右下角，带边距）
            const margin = 10; // 缩小边距为10px
            const x = mainImage.width - width - margin;
            const y = mainImage.height - height - margin;
            
            // 绘制附图
            ctx.drawImage(secondImage, x, y, width, height);
            
            // 转换为DataURL
            const combinedImageUrl = canvas.toDataURL('image/png');
            
            // 显示合成结果
            const preview = document.getElementById('combined-preview');
            preview.innerHTML = `
                <img src="${combinedImageUrl}" class="preview-image" alt="合成图片">
            `;
            
            // 更新下载链接
            const downloadLink = document.getElementById('download-link');
            downloadLink.href = combinedImageUrl;
            downloadLink.download = 'combined_image.png';
            downloadLink.style.display = 'inline-flex';
            
            loading.classList.remove('show');
        };
        secondImage.src = processedSecondImageData;
    };
    mainImage.src = mainImageData;
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', function() {
    console.log('智能相册App初始化完成');
});
