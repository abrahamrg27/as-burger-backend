import { GraphicsService } from '../services/GraphicsService';
import { Utils } from '../../config/tools/Utils';
import { CustomExceptions } from '../../config/tools/CustomExceptions';
import { OrderService } from '../services/OrderService';

class GraphicsModel{
    static async totalSales(){
        return await GraphicsService.totalSales();
    }
    static async bestSeller(mes:string){
        const res = await GraphicsService.bestSeller();        
        const labels: string[] = [];
        const data: number[] = [];
        if (res.error) return res;

        const msj = res.msg;
        if (typeof msj === 'string') {
            throw new CustomExceptions('004');
        }
        msj.forEach(element => {
            if (element.mes == mes && labels.length < 3) {
                labels.push(`#${labels.length + 1} ${element.categoria}:${element.producto}`);
                data.push(Number(element.cantidad));
            }
        });
        return {
            error: false,
            msg: {
                labels: labels.length ? labels : ['Sin datos'],
                data: data.length ? data : [0]
            }
        };
    }
    static async bestClient(){
        const res = await GraphicsService.bestClient();        
        const labels: string[] = [];
        const data: number[] = [];
        if (res.error) return res;

        const msj = res.msg;
        if (typeof msj === 'string') {
            throw new CustomExceptions('004');
        }
        msj.forEach(element => {
            if (labels.length < 3) {
                labels.push(`#${labels.length + 1} ${element.client}`);
                data.push(Number(element.compras));
            }
        });
        return {
            error: false,
            msg: {
                labels: labels.length ? labels : ['Sin datos'],
                data: data.length ? data : [0]
            }
        };
    }
    static async sales(){
        let labels = {'Enero' : 1, 'Febrero' : 2, 'Marzo' : 3, 'Abril' : 4, 'Mayo' : 5, 'Junio' : 6, 'Julio' : 7, 'Agosto' : 8, 'Septiembre' : 9, 'Octubre' : 10, 'Noviembre' : 11, 'Diciembre':12};
        let labelsAux = [];
        let data = [];
        const res = await GraphicsService.sales();
        if (res.error) return res;

        const msj = res.msg;
        if (typeof msj === 'string') {
            throw new CustomExceptions('004');
        }
        for (const [mes, num] of Object.entries(labels)) {
            let valor = 0;
            msj.forEach(element => {
                if(element.mes == num) valor = Number(element.total);
            });
            labelsAux.push(mes);
            data.push(valor);
        }
        
        
        return { error:false, msg:{"labels": labelsAux, "data": data}};
    }
    /** metodo para obtener el top 3 de productos mas vendidos por cliente */
    static async customerBestSeller(idUser: string) {
    const res = await GraphicsService.customerBestSeller(idUser);
    let labels: string[] = [];
    let data: number[] = [];
    if (res.error) return res;

    const msj = res.msg;
    if (typeof msj === 'string') {
        throw new CustomExceptions('004');
    }

    msj.forEach((element: any) => {
        labels.push(element.producto);
        data.push(Number(element.cantidad));
    });

    return { error: false, msg: { "labels": labels, "data": data } };
}
    static async avgTime(){
        return await GraphicsService.avgTime();
    }
}
export {GraphicsModel};