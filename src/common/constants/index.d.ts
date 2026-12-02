import { ConfigService } from '@nestjs/config';
export declare enum RoleEnum {
    SUPERADMIN = "SUPERADMIN",
    USER = "USER",
    DELIVERY = "DELIVERY"
}
export declare const getMessagingConfig: (configService: ConfigService) => {
    emailSender: any;
    apiKey: any;
    secret: any;
    resetPasswordUrls: {
        backoffice: any;
    };
};
export declare const awsConfig: {
    readonly client: {
        readonly accessKeyId: string | undefined;
        readonly secretAccessKey: string | undefined;
        readonly region: string | undefined;
    };
    readonly s3: {
        readonly bucket: string | undefined;
    };
    readonly timeout: {
        readonly connection: number;
        readonly socket: number;
    };
};
export declare const mercadopagoConfig: {
    accessToken: string | undefined;
    webhookUrl: string | undefined;
};
