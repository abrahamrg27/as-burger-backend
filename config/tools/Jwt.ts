import jwt, { JwtPayload } from 'jsonwebtoken';

class Jwt {
    private static readonly key: string = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9@";
    private static readonly issuer : string = "http://localhost:4200";

    // Aqui se firma el token de sesion del usuario.
    public static async signIn(data: any): Promise <string> {
        const payload ={
            data: data,
            iss: Jwt.issuer
        }

        const base64Key = Buffer.from(Jwt.key).toString('base64');

        return jwt.sign(payload, base64Key, { expiresIn: '1h' });
    }

    // Aqui se valida el token y se extrae la identidad autenticada.
    public static async getData(token: string): Promise<any | null>{
        try{
            const base64Key = Buffer.from(Jwt.key).toString('base64');
            const decoded = jwt.verify(token,base64Key,{
                issuer: Jwt.issuer,
                ignoreExpiration: false
            }) as JwtPayload;
            return decoded.data ?? null;
        }catch (error){
            return null;
        }
    }

    // Aqui se confirma que el token tenga una identidad valida.
    public static async check(token: string): Promise<boolean>{
        return (await Jwt.getData(token)) !== null;
    }
}

export { Jwt };