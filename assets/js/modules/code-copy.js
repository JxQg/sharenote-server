async function writeClipboard(text) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-1000px';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
}

export function initCodeCopy() {
    document.querySelectorAll('.markdown-body pre').forEach(pre => {
        if (pre.querySelector('.copy-code-button')) return;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'copy-code-button';
        button.textContent = '复制';

        button.addEventListener('click', async () => {
            const code = pre.querySelector('code');
            if (!code) return;

            const originalText = button.textContent;
            try {
                await writeClipboard(code.innerText.trim());
                button.textContent = '已复制';
            } catch (error) {
                console.warn('Failed to copy code block:', error);
                button.textContent = '复制失败';
            }

            window.setTimeout(() => {
                button.textContent = originalText;
            }, 2000);
        });

        pre.appendChild(button);
    });
}
