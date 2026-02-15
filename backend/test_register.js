async function testRegister() {
    try {
        console.log("Attempting to register...");
        const response = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: "Test User 2",
                email: `valdt${Date.now()}@example.com`,
                password: "password123"
            })
        });

        const data = await response.json();

        if (response.ok) {
            console.log("Registration Success:", data);
        } else {
            console.error("Registration Failed:", response.status, data);
        }
    } catch (error) {
        console.error("Network Error:", error.message);
    }
}

testRegister();
