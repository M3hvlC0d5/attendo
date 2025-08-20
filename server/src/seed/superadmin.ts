import 'dotenv/config';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
	const email = process.env.SEED_SUPERADMIN_EMAIL || 'superadmin@example.com';
	const password = process.env.SEED_SUPERADMIN_PASSWORD || 'ChangeMe123!';
	const existing = await prisma.admin.findUnique({ where: { email } });
	if (existing) {
		console.log('Super admin already exists:', email);
		return;
	}
	const hash = await bcrypt.hash(password, 10);
	await prisma.admin.create({ data: { email, password: hash, role: 'SUPERADMIN' } });
	console.log('Super admin created:', email);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });