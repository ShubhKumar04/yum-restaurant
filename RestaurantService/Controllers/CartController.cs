using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantService.Data;
using RestaurantService.Models;
using System.Security.Claims;
using System.Linq;

namespace RestaurantService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // Only logged in users
    public class CartController : ControllerBase
    {
        private readonly RestaurantDbContext _context;

        public CartController(RestaurantDbContext context)
        {
            _context = context;
        }

        // Helper to get UserId from Token
        private int GetUserId() => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);

        [HttpGet]
        public async Task<IActionResult> GetCart()
        {
            var userId = GetUserId();
            var cart = await _context.CartItems
                                     .Include(c => c.MenuItem)
                                     .Where(c => c.UserId == userId)
                                     .ToListAsync();
            return Ok(cart);
        }

        [HttpPost("add")]
        public async Task<IActionResult> AddToCart([FromBody] CartItem request)
        {
            var userId = GetUserId();

            // Check if item already in cart
            var existingItem = await _context.CartItems
                .FirstOrDefaultAsync(c => c.UserId == userId && c.MenuItemId == request.MenuItemId);

            if (existingItem != null)
            {
                existingItem.Quantity += request.Quantity;
            }
            else
            {
                request.UserId = userId;
                _context.CartItems.Add(request);
            }

            await _context.SaveChangesAsync();
            return Ok(new { Message = "Added to cart" });
        }

        // DELETE api/cart/{id} - remove a single cart item by its CartItemId
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCartItem(int id)
        {
            var userId = GetUserId();
            var item = await _context.CartItems.FindAsync(id);

            if (item == null)
                return NotFound(new { Message = "Cart item not found" });

            if (item.UserId != userId)
                return Forbid();

            _context.CartItems.Remove(item);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Removed from cart" });
        }

        // DELETE api/cart - clear all cart items for current user
        [HttpDelete]
        public async Task<IActionResult> ClearCart()
        {
            var userId = GetUserId();
            var items = await _context.CartItems
                                      .Where(c => c.UserId == userId)
                                      .ToListAsync();

            if (items.Count == 0)
                return Ok(new { Message = "Cart already empty" });

            _context.CartItems.RemoveRange(items);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Cart cleared" });
        }
    }
}