using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantService.Data;
using RestaurantService.Models;

namespace RestaurantService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MenuController : ControllerBase
    {
        private readonly RestaurantDbContext _context;

        public MenuController(RestaurantDbContext context)
        {
            _context = context;
        }

        // Public: Get Menu for a Restaurant (Only Active items)
        [HttpGet("{restaurantId}")]
        public async Task<IActionResult> GetMenu(int restaurantId)
        {
            var menu = await _context.MenuItems
                                     .Where(m => m.RestaurantId == restaurantId && m.Active == true)
                                     .ToListAsync();
            return Ok(menu);
        }

        // Admin: Add Item
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> AddMenuItem([FromBody] MenuItem item)
        {
            item.Active = true;
            _context.MenuItems.Add(item);
            await _context.SaveChangesAsync();
            return Ok(item);
        }

        // Admin: Soft Delete Item
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteMenuItem(int id)
        {
            var item = await _context.MenuItems.FindAsync(id);
            if (item == null) return NotFound();

            item.Active = false; // Soft delete
            await _context.SaveChangesAsync();
            return Ok(new { Message = "Item soft deleted" });
        }
    }
}