using Ocelot.DependencyInjection;
using Ocelot.Middleware;

var builder = WebApplication.CreateBuilder(args);

// 1. Add Ocelot Configuration File
builder.Configuration.AddJsonFile("ocelot.json", optional: false, reloadOnChange: true);

// 2. Add Ocelot Services
builder.Services.AddOcelot(builder.Configuration);

// 3. Add CORS (Crucial for Angular later)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular",
        policy => policy.WithOrigins("http://localhost:4200") // Angular's default port
                        .AllowAnyMethod()
                        .AllowAnyHeader());
});

var app = builder.Build();

// 4. Use CORS
app.UseCors("AllowAngular");

// 5. Use Ocelot Middleware
await app.UseOcelot();

app.Run();