using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantService.Data;
using RestaurantService.Models;
using System.Security.Claims;

namespace RestaurantService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly RestaurantDbContext _context;

        public OrderController(RestaurantDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);

        // Customer: Place Order
        [Authorize(Roles = "Customer")]
        [HttpPost("place")]
        public async Task<IActionResult> PlaceOrder()
        {
            var userId = GetUserId();

            // 1. Get Cart Items
            var cartItems = await _context.CartItems
                .Include(c => c.MenuItem)
                .Where(c => c.UserId == userId)
                .ToListAsync();

            if (!cartItems.Any()) return BadRequest("Cart is empty");

            // 2. Create Order Header
            var order = new Order
            {
                UserId = userId,
                RestaurantId = cartItems.First().MenuItem.RestaurantId, // Assuming single restaurant per order
                TotalAmount = cartItems.Sum(c => c.Quantity * c.MenuItem.Price),
                OrderStatus = "Pending",
                OrderDate = DateTime.Now
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync(); // Save to get OrderId

            // 3. Move items to Order_Items
            var orderItems = cartItems.Select(c => new OrderItem
            {
                OrderId = order.OrderId,
                MenuItemId = c.MenuItemId,
                Quantity = c.Quantity,
                Price = c.MenuItem.Price
            }).ToList();

            _context.OrderItems.AddRange(orderItems);

            // 4. Clear Cart
            _context.CartItems.RemoveRange(cartItems);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Order placed successfully", OrderId = order.OrderId });
        }

        // Admin: View All Orders
        [Authorize(Roles = "Admin")]
        [HttpGet("all")]
        public async Task<IActionResult> GetAllOrders()
        {
            var orders = await _context.Orders.OrderByDescending(o => o.OrderDate).ToListAsync();
            return Ok(orders);
        }

        // Admin: Update Status (Accept/Reject)
        [Authorize(Roles = "Admin")]
        [HttpPut("status/{orderId}")]
        public async Task<IActionResult> UpdateStatus(int orderId, [FromBody] string status)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null) return NotFound();

            order.OrderStatus = status;
            await _context.SaveChangesAsync();
            return Ok(new { Message = "Order status updated" });
        }
    }
}