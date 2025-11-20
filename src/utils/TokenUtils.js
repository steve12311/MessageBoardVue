/**
 * JWT Token解析工具类
 */
class TokenUtils {
    /**
     * 从token中解析用户信息
     * @param {string} token - JWT token
     * @returns {Object|null} 包含id, nickName, role的对象，解析失败返回null
     */
    static parseToken = (token) => {
        if (!token || typeof token !== 'string') {
            console.error('Invalid token: token must be a non-empty string');
            return null;
        }

        try {
            // 分割JWT token的三个部分：header.payload.signature
            const parts = token.split('.');
            if (parts.length !== 3) {
                console.error('Invalid token format: token must have 3 parts');
                return null;
            }

            // 解析payload部分（Base64解码）
            const payload = parts[1];
            const decodedPayload = TokenUtils.base64UrlDecode(payload);
            const parsedData = JSON.parse(decodedPayload);

            // 提取需要的字段
            const userInfo = {
                id: parsedData.id,
                nickName: parsedData.nickName,
                role: parsedData.role
            };

            console.log('Parsed token data:', parsedData);
            console.log('Extracted user info:', userInfo);

            return userInfo;

        } catch (error) {
            console.error('Token parsing failed:', error.message);
            return null;
        }
    }

    /**
     * Base64 URL安全解码
     * @param {string} str - Base64 URL编码的字符串
     * @returns {string} 解码后的字符串
     */
    static base64UrlDecode = (str) => {
        // 将Base64 URL安全的字符转换为标准Base64字符
        let base64 = str.replace(/-/g, '+').replace(/_/g, '/');

        // 添加padding
        const padding = base64.length % 4;
        if (padding) {
            base64 += '='.repeat(4 - padding);
        }

        // 解码Base64 - 使用TextDecoder处理UTF-8
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);

        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        // 使用TextDecoder处理UTF-8编码
        return new TextDecoder('utf-8').decode(bytes);
    }

    /**
     * 检查token是否过期
     * @param {string} token - JWT token
     * @returns {boolean} 是否过期
     */
    static isTokenExpired = (token) => {
        try {
            const payload = TokenUtils.getTokenPayload(token);
            const exp = payload?.exp;

            if (!exp) return false; // 没有exp字段视为永不过期

            // exp是Unix时间戳（秒），转换为毫秒比较
            return Date.now() >= exp * 1000;
        } catch (error) {
            console.error('Token expiration check failed:', error);
            return true;
        }
    }

    /**
     * 获取token的payload部分
     * @param {string} token - JWT token
     * @returns {Object} payload对象
     */
    static getTokenPayload = (token) => {
        try {
            const parts = token.split('.');
            const payload = parts[1];
            const decodedPayload = TokenUtils.base64UrlDecode(payload);
            return JSON.parse(decodedPayload);
        } catch (error) {
            console.error('Get token payload failed:', error);
            return {};
        }
    }

    /**
     * 手动解析你的特定token (用于调试)
     * @param {string} token - 你的token
     */
    static debugToken = (token) => {
        console.log('=== Token Debug Info ===');
        console.log('Full token:', token);

        const parts = token.split('.');
        console.log('Token parts count:', parts.length);

        // 解析header
        try {
            const header = JSON.parse(TokenUtils.base64UrlDecode(parts[0]));
            console.log('Header:', header);
        } catch (e) {
            console.log('Header parse error:', e);
        }

        // 解析payload
        try {
            const payload = TokenUtils.getTokenPayload(token);
            console.log('Payload:', payload);
            console.log('Raw payload string:', TokenUtils.base64UrlDecode(parts[1]));
        } catch (e) {
            console.log('Payload parse error:', e);
        }

        console.log('=== End Debug ===');
    }
}

// 导出工具类
export default TokenUtils;