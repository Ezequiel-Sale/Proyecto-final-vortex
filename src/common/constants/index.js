"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mercadopagoConfig = exports.awsConfig = exports.getMessagingConfig = exports.RoleEnum = void 0;
const env = process.env;
var RoleEnum;
(function (RoleEnum) {
    RoleEnum["SUPERADMIN"] = "SUPERADMIN";
    RoleEnum["USER"] = "USER";
    RoleEnum["DELIVERY"] = "DELIVERY";
})(RoleEnum || (exports.RoleEnum = RoleEnum = {}));
const getMessagingConfig = (configService) => ({
    emailSender: configService.get('EMAIL_SENDER'),
    apiKey: configService.get('MAILJET_API_KEY'),
    secret: configService.get('MAILJET_SECRET_KEY'),
    resetPasswordUrls: {
        backoffice: configService.get('BACKOFFICE_RESET_PASSWORD_URL'),
    },
});
exports.getMessagingConfig = getMessagingConfig;
exports.awsConfig = {
    client: {
        accessKeyId: env.AWS_ACCESS_KEY_ID,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
        region: env.AWS_REGION
    },
    s3: {
        bucket: env.AWS_BUCKET,
    },
    timeout: {
        connection: parseInt(env.AWS_CONNECTION_TIMEOUT),
        socket: parseInt(env.AWS_SOCKET_TIMEOUT)
    }
};
exports.mercadopagoConfig = {
    accessToken: env.MERCADOPAGO_ACCESS_TOKEN,
    webhookUrl: env.MERCADOPAGO_WEBHOOK_URL,
};
//# sourceMappingURL=index.js.map