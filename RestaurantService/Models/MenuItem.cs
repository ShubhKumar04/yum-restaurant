using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RestaurantService.Models
{
    public class MenuItem
    {
        [Key]
        [Column("menu_item_id")]
        public int MenuItemId { get; set; }

        [Column("name")]
        public string Name { get; set; }

        [Column("price")]
        public decimal Price { get; set; }

        [Column("category_id")]
        public int CategoryId { get; set; }

        [Column("restaurant_id")]
        public int RestaurantId { get; set; }

        [Column("active")]
        public bool Active { get; set; }
    }
}