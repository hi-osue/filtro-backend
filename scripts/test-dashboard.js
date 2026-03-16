import { DashboardInteractiveService } from '../services/dashboard_interactive.service.js';

const run = async () => {
	const service = new DashboardInteractiveService();
	const data = await service.getInteractiveDataset({});
	console.log('Resumen', data.resumen);
	console.log('porProductoDia sample', data.porProductoDia.slice(0, 3));
};

run().catch((err) => {
	console.error('Interactive dataset error:', err);
	process.exit(1);
});
