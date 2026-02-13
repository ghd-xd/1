// 全局变量
let currentStyle = 'redgold';
let uploadedImage = null;
let imageX = 0;
let imageY = 0;
let imageScale = 1;
let imageRotation = 0;
const canvas = document.getElementById('posterCanvas');
const ctx = canvas.getContext('2d');

// 设置画布尺寸
function initCanvas() {
    canvas.width = 600;
    canvas.height = 800;
    drawCanvas();
}

// 风格配置
const styleConfigs = {
    redgold: {
        title: '传统红金风格',
        theme: '马年大吉',
        background: 'linear-gradient(135deg, #C41E3A 0%, #8B0000 100%)',
        border: '#FFD700',
        accent: '#FFD700',
        textColor: '#FFD700'
    },
    papercut: {
        title: '剪纸风格',
        theme: '新春快乐',
        background: 'linear-gradient(180deg, #DC143C 0%, #8B0000 100%)',
        border: '#FFD700',
        accent: '#FFFFFF',
        textColor: '#FFD700'
    },
    couplet: {
        title: '对联风格',
        theme: '新春大吉',
        background: 'linear-gradient(180deg, #C41E3A 0%, #8B0000 100%)',
        border: '#FFD700',
        accent: '#FFD700',
        textColor: '#FFD700'
    },
    military: {
        title: '军营风格',
        theme: '军营马年',
        background: 'linear-gradient(135deg, #556B2F 0%, #2F4F4F 100%)',
        border: '#FFD700',
        accent: '#FFD700',
        textColor: '#FFFFFF'
    },
    lantern: {
        title: '灯笼风格',
        theme: '灯笼迎春',
        background: 'linear-gradient(135deg, #DC143C 0%, #FF4500 50%, #FFD700 100%)',
        border: '#FFD700',
        accent: '#FF6347',
        textColor: '#FFFFFF'
    },
    redpacket: {
        title: '红包风格',
        theme: '红包开运',
        background: 'linear-gradient(135deg, #C41E3A 0%, #DC143C 50%, #FF0000 100%)',
        border: '#FFD700',
        accent: '#FFD700',
        textColor: '#FFD700'
    }
};

// 风格选择
document.querySelectorAll('.style-card').forEach(card => {
    card.addEventListener('click', () => {
        currentStyle = card.dataset.style;
        goToEditor();
    });
});

function goToEditor() {
    document.getElementById('homePage').classList.remove('active');
    document.getElementById('editorPage').classList.add('active');
    
    const config = styleConfigs[currentStyle];
    document.getElementById('currentStyleTitle').textContent = config.title;
    
    // 重置参数
    imageX = 0;
    imageY = 0;
    imageScale = 1;
    imageRotation = 0;
    document.getElementById('scaleSlider').value = 100;
    document.getElementById('rotateSlider').value = 0;
    document.getElementById('scaleValue').textContent = '100%';
    document.getElementById('rotateValue').textContent = '0°';
    
    initCanvas();
}

function goHome() {
    document.getElementById('editorPage').classList.remove('active');
    document.getElementById('homePage').classList.add('active');
    uploadedImage = null;
}

// 照片上传处理
function handlePhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            uploadedImage = img;
            
            // 自动调整图片大小以适应画布
            const maxWidth = 400;
            const maxHeight = 400;
            let width = img.width;
            let height = img.height;
            
            if (width > maxWidth || height > maxHeight) {
                const ratio = Math.min(maxWidth / width, maxHeight / height);
                width *= ratio;
                height *= ratio;
            }
            
            imageScale = 1;
            imageX = 0;
            imageY = 0;
            imageRotation = 0;
            
            document.getElementById('scaleSlider').value = 100;
            document.getElementById('rotateSlider').value = 0;
            document.getElementById('scaleValue').textContent = '100%';
            document.getElementById('rotateValue').textContent = '0°';
            
            drawCanvas();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// 更新照片变换
function updatePhotoTransform() {
    imageScale = document.getElementById('scaleSlider').value / 100;
    imageRotation = parseInt(document.getElementById('rotateSlider').value);
    
    document.getElementById('scaleValue').textContent = document.getElementById('scaleSlider').value + '%';
    document.getElementById('rotateValue').textContent = imageRotation + '°';
    
    drawCanvas();
}

// 移动照片
function movePhoto(direction) {
    const step = 10;
    switch(direction) {
        case 'up': imageY -= step; break;
        case 'down': imageY += step; break;
        case 'left': imageX -= step; break;
        case 'right': imageX += step; break;
    }
    drawCanvas();
}

// 绘制画布
function drawCanvas() {
    const config = styleConfigs[currentStyle];
    const width = canvas.width;
    const height = canvas.height;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 绘制背景
    const gradient = createGradient(config.background, width, height);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // 绘制马年装饰元素
    drawStyleElements(config);

    // 绘制照片区域
    if (uploadedImage) {
        ctx.save();
        
        // 照片位置和变换
        const photoWidth = 400;
        const photoHeight = 400;
        const photoX = (width - photoWidth) / 2 + imageX;
        const photoY = 200 + imageY;
        
        ctx.translate(photoX + photoWidth/2, photoY + photoHeight/2);
        ctx.rotate(imageRotation * Math.PI / 180);
        ctx.scale(imageScale, imageScale);
        
        // 裁剪区域
        ctx.beginPath();
        ctx.roundRect(-photoWidth/2, -photoHeight/2, photoWidth, photoHeight, 20);
        ctx.clip();
        
        // 绘制图片
        ctx.drawImage(uploadedImage, -photoWidth/2, -photoHeight/2, photoWidth, photoHeight);
        
        ctx.restore();
        
        // 照片边框
        ctx.strokeStyle = config.border;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect((width - photoWidth)/2 + imageX, 200 + imageY, photoWidth, photoHeight, 20);
        ctx.stroke();
    } else {
        // 占位图
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(100, 200, 400, 400);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('📷 点击下方上传照片', width/2, 400);
    }

    // 绘制标题
    drawTitle(config);

    // 绘制装饰边框
    drawBorder(config);
}

// 创建渐变
function createGradient(gradientStr, width, height) {
    if (gradientStr.includes('135deg')) {
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        const colors = gradientStr.match(/#[A-Fa-f0-9]{6}/g);
        gradient.addColorStop(0, colors[0]);
        gradient.addColorStop(1, colors[1]);
        return gradient;
    } else if (gradientStr.includes('180deg')) {
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        const colors = gradientStr.match(/#[A-Fa-f0-9]{6}/g);
        if (colors.length >= 2) {
            gradient.addColorStop(0, colors[0]);
            gradient.addColorStop(1, colors[1]);
            return gradient;
        }
    } else if (gradientStr.includes('50%')) {
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        const colors = gradientStr.match(/#[A-Fa-f0-9]{6}/g);
        gradient.addColorStop(0, colors[0]);
        gradient.addColorStop(0.5, colors[1]);
        gradient.addColorStop(1, colors[2]);
        return gradient;
    }
    return gradientStr;
}

// 绘制风格元素
function drawStyleElements(config) {
    const width = canvas.width;
    const height = canvas.height;

    ctx.save();
    
    // 顶部装饰
    if (currentStyle === 'redgold') {
        // 红金风格装饰
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 80px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🐴', width/2, 150);
        
        // 金边装饰
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(width/2, 130, 60 + i*10, 0, Math.PI * 2);
            ctx.stroke();
        }
    } else if (currentStyle === 'papercut') {
        // 剪纸风格
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 60px Arial';
        ctx.textAlign = 'center';
        
        // 剪纸马
        ctx.fillText('🐴', width/2, 140);
        
        // 剪纸装饰线条
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.moveTo(50 + i*20, 80);
            ctx.lineTo(50 + i*20, 180);
            ctx.stroke();
        }
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.moveTo(500 - i*20, 80);
            ctx.lineTo(500 - i*20, 180);
            ctx.stroke();
        }
    } else if (currentStyle === 'couplet') {
        // 对联风格
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        
        // 对联
        ctx.fillText('春', 50, 400);
        ctx.fillText('风', 50, 430);
        ctx.fillText('送', 50, 460);
        ctx.fillText('暖', 50, 490);
        
        ctx.fillText('岁', 550, 400);
        ctx.fillText('月', 550, 430);
        ctx.fillText('更', 550, 460);
        ctx.fillText('新', 550, 490);
        
        // 横批
        ctx.font = 'bold 30px Arial';
        ctx.fillText('马年大吉', width/2, 100);
        
        ctx.font = 'bold 80px Arial';
        ctx.fillText('🐴', width/2, 150);
    } else if (currentStyle === 'military') {
        // 军营风格
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 70px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🐴', width/2, 140);
        
        // 星星装饰
        ctx.font = '40px Arial';
        ctx.fillText('⭐', 80, 100);
        ctx.fillText('⭐', 520, 100);
        
        // 军绿色装饰
        ctx.fillStyle = 'rgba(85, 107, 47, 0.3)';
        ctx.fillRect(20, 650, 560, 100);
    } else if (currentStyle === 'lantern') {
        // 灯笼风格
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 60px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🏮', width/2, 130);
        
        // 灯笼装饰
        ctx.font = '30px Arial';
        ctx.fillText('🏮', 50, 150);
        ctx.fillText('🏮', 550, 150);
        ctx.fillText('🏮', 50, 650);
        ctx.fillText('🏮', 550, 650);
        
        // 灯笼穗子
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(width/2 - 20 + i*20, 150);
            ctx.lineTo(width/2 - 20 + i*20, 180);
            ctx.stroke();
        }
    } else if (currentStyle === 'redpacket') {
        // 红包风格
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 70px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🧧', width/2, 140);
        
        // 钱币装饰
        ctx.font = '40px Arial';
        ctx.fillText('💰', 80, 100);
        ctx.fillText('💰', 520, 100);
        
        // 红包边框装饰
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.strokeRect(30, 650, 540, 80);
    }
    
    ctx.restore();
}

// 绘制标题
function drawTitle(config) {
    const width = canvas.width;
    const height = canvas.height;

    ctx.save();
    
    // 主题文字
    ctx.fillStyle = config.textColor;
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeText(config.theme, width/2, 680);
    ctx.fillText(config.theme, width/2, 680);
    
    // 副标题
    ctx.font = '24px Arial';
    ctx.fillStyle = config.accent;
    ctx.fillText('2026年春节', width/2, 720);
    
    ctx.restore();
}

// 绘制边框
function drawBorder(config) {
    const width = canvas.width;
    const height = canvas.height;

    ctx.save();
    
    ctx.strokeStyle = config.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, width-20, height-20);
    
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, width-36, height-36);
    
    ctx.restore();
}

// 生成海报
function generatePoster() {
    if (!uploadedImage) {
        alert('请先上传照片！');
        return;
    }

    // 显示加载
    document.getElementById('loadingMask').style.display = 'flex';
    
    setTimeout(() => {
        const dataURL = canvas.toDataURL('image/png');
        
        document.getElementById('previewImage').src = dataURL;
        
        document.getElementById('editorPage').classList.remove('active');
        document.getElementById('previewPage').classList.add('active');
        
        // 隐藏加载
        document.getElementById('loadingMask').style.display = 'none';
    }, 1500);
}

// 下载海报
function downloadPoster() {
    const dataURL = canvas.toDataURL('image/png');
    
    // 创建下载链接
    const link = document.createElement('a');
    link.download = `马年春节海报_${currentStyle}_${Date.now()}.png`;
    link.href = dataURL;
    link.click();
}

// 返回编辑
function backToEditor() {
    document.getElementById('previewPage').classList.remove('active');
    document.getElementById('editorPage').classList.add('active');
}

// 制作新海报
function startNew() {
    document.getElementById('previewPage').classList.remove('active');
    document.getElementById('homePage').classList.add('active');
    
    // 重置所有参数
    uploadedImage = null;
    imageX = 0;
    imageY = 0;
    imageScale = 1;
    imageRotation = 0;
    
    // 重置滑块
    document.getElementById('scaleSlider').value = 100;
    document.getElementById('rotateSlider').value = 0;
    document.getElementById('scaleValue').textContent = '100%';
    document.getElementById('rotateValue').textContent = '0°';
    
    // 重置文件输入
    document.getElementById('photoUpload').value = '';
}

// 初始化
window.onload = function() {
    initCanvas();
    
    // 添加触摸事件支持
    let touchStartX = 0;
    let touchStartY = 0;
    
    canvas.addEventListener('touchstart', function(e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    });
    
    canvas.addEventListener('touchmove', function(e) {
        e.preventDefault();
        const touchX = e.touches[0].clientX;
        const touchY = e.touches[0].clientY;
        
        imageX += (touchX - touchStartX) * 0.5;
        imageY += (touchY - touchStartY) * 0.5;
        
        touchStartX = touchX;
        touchStartY = touchY;
        
        drawCanvas();
    });
};