---
title: "How to Make a Smooth Movement System for a 2D Platformer in Godot"
description: "Build a smooth 2D platformer movement system in Godot, with acceleration, coyote time, jump buffering and code you can reuse."
metaDescription: "Build a smooth 2D platformer movement system in Godot: acceleration, coyote time and jump buffering, with code you can drop into your project."
author: iga-team
reviewer: ulises-rubino
category: production
tags: ["godot", "2d-platformer", "movement", "tutorial"]
level: intermediate
publishedAt: 2025-05-15
updatedAt: 2026-12-25
heroImage: "/og/how-to-make-a-smooth-movement-system-for-a-2d-platformer-in-godot.png"
heroAlt: "Title card for the Godot 2D platformer movement guide from Indie Game Academy"
heroWidth: 1200
heroHeight: 630
featured: true
cta: free-class
faq:
  - question: "What makes 2D platformer movement feel smooth in Godot?"
    answer: "Responsive acceleration and deceleration, a jump with variable height, coyote time, and jump buffering. Together they make the character do what the player intended, even when the input was a few frames early or late."
  - question: "What is coyote time?"
    answer: "Coyote time is a short grace window after walking off a ledge during which a jump still works. It removes the most common cause of missed jumps in platformers."
  - question: "What is jump buffering?"
    answer: "Jump buffering remembers a jump press made slightly before landing and executes it on touchdown, so early inputs are not eaten."
  - question: "Which Godot node should I use for a 2D platformer character?"
    answer: "CharacterBody2D is the standard choice: it gives you move_and_slide collision handling while you control velocity directly, which is what this guide builds on."
---

Smooth 2D platformer movement in Godot comes from four pieces: acceleration and deceleration instead of instant speed, a variable-height jump, coyote time, and jump buffering. This guide builds each piece on CharacterBody2D, with code you can drop into your project and tune.

<img src="https://raw.githubusercontent.com/godotengine/godot-demo-projects/3.2-57baf0a/2d/platformer/screenshots/shoot.png" alt="Screenshot of the Godot 2D platformer demo project" loading="lazy" />

If you’ve ever lost track of time while leaping between platforms, dodging obstacles, or simply enjoying movement that feels _just right_ in your hands, you know that **the magic of a 2D platformer largely lies in its movement system.**

From Mario’s jumps to Celeste’s acrobatic fluidity, movement isn’t just how a character gets from point A to B; it’s the primary language through which the player interacts and engages with the game world. Getting that feel right can be the difference between being frustrating to being addictive.

In this article, we’ll break down how Godot handles 2D movement. We’ll cover everything from the essential foundations to those polished techniques that make a game feel professional and, most importantly, fun! We’ll explore how to build a solid base and then how to add those layers of “game feel”.

* * *

### What Makes a Great 2D Platformer Movement System?

Let’s lay the groundwork first. What exactly are we talking about when we refer to a “2D platformer movement system”? In essence, it’s the set of rules and mechanics that dictate how the player-controlled character interacts with and moves through the game world.

For your game’s characters to come alive, they need to be able to perform some fundamental actions:

1.  **Player Input:** How does the player tell the character what to do? Usually, through the keyboard (arrow keys, WASD, spacebar) or a gamepad. Godot makes managing these inputs easy through its `InputMap`.
2.  **Horizontal Movement:** The ability to run or walk left and right. It sounds simple, but speed, acceleration, and deceleration here are crucial for the game’s feel, even things like [Coyote Time.](https://blogs.bsu.edu/teaching-innovation/2023/11/15/coyote-time-games-teach-forgiveness-learning/)
3.  **Jumping:** The act of defying gravity to reach new heights, avoid enemies, or cross chasms. Jump height, airtime, and how it’s controlled are vital.
4.  **Gravity:** The ever-present force pulling our character downwards. Without it, we’d all float endlessly to the furthest reaches of the Y axis. Adjusting its intensity is key to the character’s “weight.”
5.  **Collisions:** Characters needs to understand when it’s treading on the ground, hitting a wall, or landing on a platform. Godot handles this with nodes like `CharacterBody2D` and its `CollisionShape2D`.

The main node we’ll work with for our playable character will be `CharacterBody2D`. This node is specifically designed for characters that need custom movement control, where we, the developers, dictate how it responds to inputs and physics, rather than it being a purely engine-simulated physics object. We’ll accompany it with a `CollisionShape2D` to define its physical shape and, likely, an `AnimatedSprite2D` or `Sprite2D` to give it its visual appearance.

<img src="https://user-images.githubusercontent.com/21325943/215806350-9c71ceab-3c81-42b3-9c97-65068d732931.png" alt="CollisionShape2D debug drawing exhibits unstable graphical glitches · Issue #56320 · godotengine/godot · GitHub" loading="lazy" />

* * *

### What Makes a 2D Movement System “Good”?

We’ve all played that game where the character feels clunky, slippery, or just doesn’t respond as we expect. And conversely, we’ve experienced how _good_ it feels when controlling a character that moves just how we want to. That _game feel_, isn’t accidental; it’s the result of thoughtful design and implementation.

Here are some key ingredients for an exceptional 2D movement system:

-   **Responsiveness:** When the player presses a button, the character should react immediately. Delays, however small, can make the controls feel sluggish or disconnected.
-   **Precise yet Believable Control:** The player should feel in complete command, but the character should also have a certain “weight” and obey physics that, while not strictly realistic (pure rigid bodies are often not ideal for platformers, remember that realism is not always fun), are consistent and predictable. We want control, not a physics simulation that wrests control away at crucial moments.
-   **Forgiveness (Player-Friendly Factor):** Platformers can be challenging, but they shouldn’t feel unfair (usually, at least). Some techniques help make the game more lenient without sacrificing challenge:
    -   **Coyote Time:** Ever tried to jump right at the edge of a platform and felt like you fell even though you swore you pressed the button in time? “Coyote time” is the standard industry name of this mechanic, it gives you a tiny window of a few fractions of a second to jump _after_ you’ve walked off the platform. It’s a subtle but powerful lifesaver!
        
        <figure><img fetchpriority="high" decoding="async" src="https://i.ytimg.com/vi/bJOpkFIEwCA/maxresdefault.jpg" alt="Coyote Time in 3 minutes! Godot Tutorial" width="411" height="231"><figcaption><em><a href="https://www.youtube.com/watch?v=bJOpkFIEwCA&amp;ab_channel=StevePixelFace"><strong>Watch this video from StevePixelFace</strong></a> that explains it perfectly while in Godot</em></figcaption></figure>
        
    -   **Jump Buffering:** Similarly, if you press the jump button an instant _before_ hitting the ground, the game can “remember” that press and execute the jump as soon as you land. This makes chained jumps and quick movements feel much smoother.
-   **Fluidity and Visual/Auditory Polish:**
    -   **Acceleration and Deceleration:** Instead of the character reaching top speed instantly and stopping on a dime, smooth acceleration and deceleration make movement feel more natural and polished.
    -   **Variable Jump Height:** Allowing the player to control jump height by holding the button longer or shorter adds a layer of skill and control. A short tap for a small hop, a long press to reach that distant platform.
    -   **Coordinated Animations:** Animations aren’t just decorative; they should reinforce the character’s state and action. A run animation when running, a jump animation when jumping, a fall animation, etc. A character sliding in their “idle” animation while moving breaks immersion.
    -   **Sound Effects:** A “thump” on landing, a “swoosh” when jumping… it all contributes hugely to the feel.

Avoiding common mistakes is just as important. A character that feels too “floaty” or too “heavy,” unresponsive controls, or mechanics added without a clear purpose (like a double jump that doesn’t fit the level design) can ruin the experience. The goal is to find that sweet spot where the challenge comes from the level design, not from fighting the controls.

_Although made for Unity, **[this video from Sasquatch B Studios](https://www.youtube.com/watch?v=zHSWG05byEc&t)** shows all of these features and how well they complement each other_

* * *

### Godot’s Approach to 2D Movement

-   **Nodes and Scenes:** Godot’s node-based and scene architecture is intuitive and powerful. You can build your character as a scene composed of several specialized nodes:
    
    -   **`CharacterBody2D`:** As we mentioned, this is the heart of our character. It’s specifically designed for bodies moved by code, giving you full control over their behavior. It’s not a `RigidBody2D` that simply reacts to physics forces; you write the logic that updates its `velocity`.
    -   **`CollisionShape2D`:** A child of the `CharacterBody2D`, it defines the character’s geometric shape for collision detection. It can be a capsule (great for slopes), a rectangle, etc.
    -   **`AnimatedSprite2D` (or `Sprite2D`):** For visual representation and animations.
    -   Each node has a clear purpose, making the structure easy to understand and expand.
-   **`move_and_slide()`:** This is _the_ main function you’ll use in your `CharacterBody2D`‘s script to move it. What it does is take your character’s current velocity vector and try to move it along that vector during a physics frame. The magic is that it handles all collisions for you:
    
    -   If it hits something, it will stop or slide along the surface (depending on the nature of the collision and the `CharacterBody2D`‘s settings).
    -   It updates the body’s state, such as whether it’s on the floor (`is_on_floor()`), on a wall (`is_on_wall()`), or on the ceiling (`is_on_ceiling()`). These functions are crucial for your game’s logic (e.g., only allowing jumps if `is_on_floor()` is true).
    -   All this saves you from manually writing complex collision detection and response routines.

* * *

### Implementing Your Movement System in Godot

| Technique | What it fixes | Typical starting value |
|---|---|---|
| Acceleration / deceleration | Slippery or twitchy starts and stops | Tune to reach max speed in about 0.1s |
| Variable jump height | Floaty, one-size jumps | Cut upward velocity when jump is released |
| Coyote time | Missed jumps at ledge edges | 0.08 to 0.12 seconds |
| Jump buffering | Eaten inputs before landing | 0.1 to 0.15 seconds |

Don’t worry, we’re not going to write a complete game here, but we’ll give you the building blocks and conceptual logic that you can adapt and expand. I highly recommend you consult Godot’s official documentation on 2D movement and watch the reference videos you mentioned for more detailed and visual code examples.

**1\. Character Structure (Nodes):**

First, set up your player scene. A typical structure might be:

```
Player (CharacterBody2D)
├── AnimatedSprite2D (for visual animations)
├── CollisionShape2D (defines the physical shape, e.g., CapsuleShape2D)
└── Camera2D (optional, if you want the camera to follow the player)
```

Make sure the main script is attached to your `Player (CharacterBody2D)` node.

**2\. Essential Variables (in your GDScript):**

At the beginning of your script, define the variables that will control your character’s behavior.

```
# Player.gd
extends CharacterBody2D

# Movement Constants
const SPEED = 150.0       # Horizontal movement speed (pixels/second)
const JUMP_VELOCITY = -300.0 # Jump strength (negative because Y goes down)

# Gravity - you can get it from project settings or define it here
var gravity = ProjectSettings.get_setting("physics/2d/default_gravity")

# Other variables you might need
var air_jumps = 1         # For a double jump
var current_air_jumps = 0

# Variables for "game feel" techniques (we'll initialize them later)
var coyote_timer = 0.0
const COYOTE_TIME_THRESHOLD = 0.1 # 100 milliseconds of coyote time

var jump_buffer_timer = 0.0
const JUMP_BUFFER_TIME_THRESHOLD = 0.1 # 100 milliseconds for jump buffer
```

**3\. Movement Logic in `_physics_process(delta)`:**

The `_physics_process(delta)` function is called every physics frame. This is where we’ll update our character’s velocity and call `move_and_slide()`.

```
func _physics_process(delta):
    # Apply gravity
    if not is_on_floor():
        velocity.y += gravity * delta
    else:
        # Reset air jumps and coyote time when on the floor
        current_air_jumps = air_jumps
        coyote_timer = COYOTE_TIME_THRESHOLD # Reload coyote time

    # Update timers
    if coyote_timer > 0:
        coyote_timer -= delta
    if jump_buffer_timer > 0:
        jump_buffer_timer -= delta

    # Handle Jump input (with buffer and coyote time)
    if Input.is_action_just_pressed("jump"): # "jump" is an action defined in InputMap
        jump_buffer_timer = JUMP_BUFFER_TIME_THRESHOLD

    if jump_buffer_timer > 0:
        if is_on_floor() or coyote_timer > 0: # Normal jump or coyote time jump
            velocity.y = JUMP_VELOCITY
            jump_buffer_timer = 0 # Consume buffer
            coyote_timer = 0 # Consume coyote time if used
        elif current_air_jumps > 0: # Air jump (double jump, etc.)
            velocity.y = JUMP_VELOCITY * 0.8 # Perhaps a bit weaker
            current_air_jumps -= 1
            jump_buffer_timer = 0 # Consume buffer

    # Handle Horizontal input
    var direction = Input.get_axis("move_left", "move_right") # "move_left" & "move_right" from InputMap

    # Movement with simple acceleration/deceleration (you can make this more complex)
    if direction:
        # We use move_toward for basic acceleration/deceleration
        velocity.x = move_toward(velocity.x, direction * SPEED, SPEED * 2.0 * delta) # Last value is acceleration
        # Flip the sprite
        if $AnimatedSprite2D: # Ensure the node exists
            $AnimatedSprite2D.flip_h = (direction < 0)
    else:
        velocity.x = move_toward(velocity.x, 0, SPEED * 2.0 * delta) # Decelerate to a stop

    move_and_slide()

    # Update animations (simplified)
    update_animations()
```

**4\. Updating Animations (Conceptual Example):**

This function would be called at the end of `_physics_process`.

```
func update_animations():
    if not $AnimatedSprite2D: return # Exit if no AnimatedSprite2D

    if not is_on_floor():
        if velocity.y < 0:
            $AnimatedSprite2D.play("jump")
        else:
            $AnimatedSprite2D.play("fall")
    else:
        if abs(velocity.x) > 5: # A small threshold to avoid switching to "run" if barely moving
            $AnimatedSprite2D.play("run")
        else:
            $AnimatedSprite2D.play("idle")
```

_Remember to set up these animations (“jump”, “fall”, “run”, “idle”) in your `AnimatedSprite2D` node._

**5\. Implementing Additional Enhancements:**

-   **Variable Jump Height:** For this, you need to detect when the jump button is _released_. If the character is rising (`velocity.y < 0`) and the jump button is released, you can reduce the `y` velocity (e.g., `velocity.y *= 0.5`).
    
    ```
    # Inside _physics_process, after handling initial jump
    if Input.is_action_just_released("jump") and velocity.y < 0:
        velocity.y *= 0.5 # Or velocity.y = max(velocity.y, JUMP_VELOCITY * 0.3) to not cut too much
    ```
    
-   **Modularity:** Video 2 from your reference list talks about a modular approach by creating components. While we didn’t create separate nodes here for brevity, you can see how the logic is grouped in `_physics_process` to handle gravity, jumping, and horizontal movement. For larger projects, separating these logics into smaller functions (like `handle_gravity(delta)`, `handle_jump(delta)`, `handle_horizontal_movement(delta)`) is excellent practice.
    

**A Few Words on the “Code”:** The snippets above are conceptual and simplified to illustrate the logic. In a real game, you’ll want to:

-   Finely tune all values (speed, gravity, coyote/buffer times, jump forces).
-   Handle more states (crouching, dashing, attacking, etc.).
-   Have a more robust animation system, perhaps using an `AnimationTree` for complex transitions.
-   Organize your code into more specific functions for clarity.

**[Godot’s documentation](https://docs.godotengine.org/en/stable/tutorials/2d/2d_movement.html)** on `CharacterBody2D` and 2D movement tutorials are your best friends here, along with the videos you’ve been watching. Experiment!

* * *

### Customization and Next Steps

-   **Experiment Fearlessly:** There are no magic values that work for every game. Play with the numbers:
    -   How fast should your character be?
    -   How high should they jump?
    -   How does gravity feel? Too floaty or too heavy?
    -   Adjust the `COYOTE_TIME_THRESHOLD` and `JUMP_BUFFER_TIME_THRESHOLD`. Small changes here can have a big impact on the feel.
-   **Add More Mechanics:** Once you’re comfortable with the basics, consider expanding your character’s abilities:
    -   **Dash:** A quick burst of movement in one direction.
    -   **Wall Jump:** The ability to jump off walls.
    -   **Crouch and Slide:** For getting through tight spaces.
    -   **Different States:** Maybe your character moves differently underwater or on ice.
-   **Observe and Learn:** Play your favorite platformers and pay attention to how the movement feels. What do you like about it? How could you emulate those sensations in Godot?

Remember, the goal is to create a movement system that is not only functional but also _fun_ and aligns with your game’s overall vision.

* * *

### Conclusion

Creating a great movement system is an iterative art. Don’t be discouraged if it doesn’t feel perfect on the first try. Test, tweak, get feedback, and above all, have fun!

Movement is only half of game feel; the other half is design. Our [RPG progression guide](/how-to-design-an-rpg-progression-system-that-keeps-players-engaged/) covers systems that keep players going, and [prototyping a game with only your voice](/how-to-prototype-a-game-using-only-your-voice/) is a fast way to test whether a mechanic is fun before you code it. If you want to build a full platformer with a professor reviewing your work, that is [Level 2: Explore](/programs/level-2/).
