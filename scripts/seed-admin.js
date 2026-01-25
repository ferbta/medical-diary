const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const readline = require('readline/promises');

const prisma = new PrismaClient();

async function main() {
    // Dynamic import jose since it is an ESM module
    const { SignJWT } = await import('jose');
    const SECRET = new TextEncoder().encode(process.env.SECERT_KEY || 'default_secret');

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    try {
        console.log('\n--- Cài đặt tài khoản Admin ---');

        let adminUsername = process.argv[2];
        let adminPassword = process.argv[3];

        if (!adminUsername) {
            adminUsername = await rl.question('Nhập tên đăng nhập (ví dụ: admin): ');
        }

        if (!adminPassword) {
            adminPassword = await rl.question('Nhập mật khẩu: ');
        }

        if (!adminUsername || !adminPassword) {
            console.error('\nLỗi: Bạn phải nhập cả tên đăng nhập và mật khẩu.');
            return;
        }

        const hashedPassword = await bcrypt.hash(adminPassword, 10);


        const admin = await prisma.admin.upsert({
            where: { username: adminUsername },
            update: { password: hashedPassword },
            create: {
                username: adminUsername,
                password: hashedPassword,
            },
        });

        // Generate JWT (matching login route logic)
        const token = await new SignJWT({ username: admin.username, userId: admin.id })
            .setProtectedHeader({ alg: 'HS256' })
            .setExpirationTime('24h')
            .sign(SECRET);

        // Update jwtToken in DB
        await prisma.admin.update({
            where: { id: admin.id },
            data: { jwtToken: token }
        });

        console.log(`\nThành công! Tài khoản admin "${admin.username}" đã được khởi tạo/cập nhật và token đã được tạo.`);
    } catch (err) {
        console.error('\nĐã xảy ra lỗi:', err);
    } finally {
        rl.close();
        await prisma.$disconnect();
    }
}

main();
