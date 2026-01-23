const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const readline = require('readline/promises');

const prisma = new PrismaClient();

async function main() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    try {
        console.log('\n--- Cài đặt tài khoản Admin ---');
        const adminUsername = await rl.question('Nhập tên đăng nhập (ví dụ: admin): ');
        const adminPassword = await rl.question('Nhập mật khẩu: ');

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

        console.log(`\nThành công! Tài khoản admin "${admin.username}" đã được khởi tạo/cập nhật.`);
    } catch (err) {
        console.error('\nĐã xảy ra lỗi:', err);
    } finally {
        rl.close();
        await prisma.$disconnect();
    }
}

main();
